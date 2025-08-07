import * as tf from '@tensorflow/tfjs';

class KeystrokeModel {
    constructor() {
        this.model = null;
        this.isModelLoaded = false;
        this.featureSize = 10; // 특징 벡터 크기
        this.history = [];
    }

    // 모델 초기화
    async initializeModel() {
        try {
            // 간단한 신경망 모델 생성
            this.model = tf.sequential({
                layers: [
                    // 입력층
                    tf.layers.dense({
                        inputShape: [this.featureSize],
                        units: 64,
                        activation: 'relu',
                        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                    }),
                    tf.layers.dropout({ rate: 0.3 }),
                    
                    // 은닉층 1
                    tf.layers.dense({
                        units: 32,
                        activation: 'relu',
                        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                    }),
                    tf.layers.dropout({ rate: 0.2 }),
                    
                    // 은닉층 2
                    tf.layers.dense({
                        units: 16,
                        activation: 'relu',
                        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                    }),
                    tf.layers.dropout({ rate: 0.1 }),
                    
                    // 출력층 (이진 분류: 본인/타인)
                    tf.layers.dense({
                        units: 1,
                        activation: 'sigmoid'
                    })
                ]
            });

            // 모델 컴파일
            this.model.compile({
                optimizer: tf.train.adam(0.001),
                loss: 'binaryCrossentropy',
                metrics: ['accuracy']
            });

            this.isModelLoaded = true;
            console.log('키스트로크 모델이 초기화되었습니다.');
            return true;
        } catch (error) {
            console.error('모델 초기화 실패:', error);
            return false;
        }
    }

    // 사용자별 모델 생성
    async createUserModel(userId) {
        try {
            const userModel = tf.sequential({
                layers: [
                    // 입력층
                    tf.layers.dense({
                        inputShape: [this.featureSize],
                        units: 128,
                        activation: 'relu',
                        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                    }),
                    tf.layers.batchNormalization(),
                    tf.layers.dropout({ rate: 0.4 }),
                    
                    // 은닉층 1
                    tf.layers.dense({
                        units: 64,
                        activation: 'relu',
                        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                    }),
                    tf.layers.batchNormalization(),
                    tf.layers.dropout({ rate: 0.3 }),
                    
                    // 은닉층 2
                    tf.layers.dense({
                        units: 32,
                        activation: 'relu',
                        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
                    }),
                    tf.layers.batchNormalization(),
                    tf.layers.dropout({ rate: 0.2 }),
                    
                    // 출력층
                    tf.layers.dense({
                        units: 1,
                        activation: 'sigmoid'
                    })
                ]
            });

            userModel.compile({
                optimizer: tf.train.adam(0.0005),
                loss: 'binaryCrossentropy',
                metrics: ['accuracy', 'precision', 'recall']
            });

            return userModel;
        } catch (error) {
            console.error('사용자 모델 생성 실패:', error);
            return null;
        }
    }

    // 데이터 전처리
    preprocessData(featureVectors) {
        try {
            // 특징 벡터를 텐서로 변환
            const tensor = tf.tensor2d(featureVectors);
            
            // 정규화 (Z-score normalization)
            const mean = tensor.mean(0);
            const std = tensor.sub(mean).square().mean(0).sqrt();
            const normalized = tensor.sub(mean).div(std);
            
            return normalized;
        } catch (error) {
            console.error('데이터 전처리 실패:', error);
            return null;
        }
    }

    // 모델 훈련
    async trainModel(userId, trainingData, epochs = 100) {
        try {
            const userModel = await this.createUserModel(userId);
            if (!userModel) return false;

            // 훈련 데이터 준비
            const positiveSamples = trainingData; // 본인 데이터
            const negativeSamples = this.generateNegativeSamples(trainingData); // 타인 데이터 시뮬레이션
            
            const allFeatures = [...positiveSamples, ...negativeSamples];
            const labels = [
                ...new Array(positiveSamples.length).fill(1), // 본인 = 1
                ...new Array(negativeSamples.length).fill(0)  // 타인 = 0
            ];

            // 데이터 전처리
            const processedFeatures = this.preprocessData(allFeatures);
            const processedLabels = tf.tensor2d(labels, [labels.length, 1]);

            // 데이터 셔플
            const shuffledIndices = tf.util.createShuffledIndices(allFeatures.length);
            const shuffledFeatures = processedFeatures.gather(shuffledIndices);
            const shuffledLabels = processedLabels.gather(shuffledIndices);

            // 훈련/검증 분할 (80:20)
            const splitIndex = Math.floor(allFeatures.length * 0.8);
            const trainFeatures = shuffledFeatures.slice([0, 0], [splitIndex, -1]);
            const trainLabels = shuffledLabels.slice([0, 0], [splitIndex, -1]);
            const valFeatures = shuffledFeatures.slice([splitIndex, 0], [-1, -1]);
            const valLabels = shuffledLabels.slice([splitIndex, 0], [-1, -1]);

            // 모델 훈련
            const history = await userModel.fit(trainFeatures, trainLabels, {
                epochs: epochs,
                batchSize: 16,
                validationData: [valFeatures, valLabels],
                callbacks: {
                    onEpochEnd: (epoch, logs) => {
                        console.log(`Epoch ${epoch + 1}: loss=${logs.loss.toFixed(4)}, accuracy=${logs.accuracy.toFixed(4)}, val_loss=${logs.val_loss.toFixed(4)}, val_accuracy=${logs.val_accuracy.toFixed(4)}`);
                    }
                }
            });

            // 모델 저장
            await this.saveModel(userId, userModel);
            
            // 메모리 정리
            processedFeatures.dispose();
            processedLabels.dispose();
            shuffledFeatures.dispose();
            shuffledLabels.dispose();
            trainFeatures.dispose();
            trainLabels.dispose();
            valFeatures.dispose();
            valLabels.dispose();

            this.history.push({
                userId: userId,
                history: history,
                timestamp: Date.now()
            });

            return true;
        } catch (error) {
            console.error('모델 훈련 실패:', error);
            return false;
        }
    }

    // 타인 데이터 시뮬레이션 (데이터 증강)
    generateNegativeSamples(positiveSamples) {
        const negativeSamples = [];
        const numNegative = positiveSamples.length * 2; // 본인 데이터의 2배

        for (let i = 0; i < numNegative; i++) {
            const baseSample = positiveSamples[Math.floor(Math.random() * positiveSamples.length)];
            const negativeSample = baseSample.map((value, index) => {
                // 각 특징에 랜덤 노이즈 추가
                const noise = (Math.random() - 0.5) * 0.3; // ±15% 노이즈
                return value * (1 + noise);
            });
            negativeSamples.push(negativeSample);
        }

        return negativeSamples;
    }

    // 모델 저장
    async saveModel(userId, model) {
        try {
            const modelPath = `keystroke_model_${userId}`;
            await model.save(`localStorage://${modelPath}`);
            console.log(`모델이 저장되었습니다: ${modelPath}`);
            return true;
        } catch (error) {
            console.error('모델 저장 실패:', error);
            return false;
        }
    }

    // 모델 로드
    async loadModel(userId) {
        try {
            const modelPath = `localStorage://keystroke_model_${userId}`;
            const model = await tf.loadLayersModel(modelPath);
            console.log(`모델이 로드되었습니다: ${modelPath}`);
            return model;
        } catch (error) {
            console.error('모델 로드 실패:', error);
            return null;
        }
    }

    // 키스트로크 인증
    async authenticate(userId, featureVector) {
        try {
            // 모델 로드
            const model = await this.loadModel(userId);
            if (!model) {
                throw new Error('사용자 모델을 찾을 수 없습니다.');
            }

            // 특징 벡터 전처리
            const processedFeatures = this.preprocessData([featureVector]);
            
            // 예측 수행
            const prediction = model.predict(processedFeatures);
            const confidence = await prediction.data();
            
            // 메모리 정리
            processedFeatures.dispose();
            prediction.dispose();

            const result = {
                isAuthenticated: confidence[0] > 0.5,
                confidence: confidence[0],
                threshold: 0.5
            };

            console.log(`인증 결과: ${result.isAuthenticated ? '성공' : '실패'} (신뢰도: ${(confidence[0] * 100).toFixed(2)}%)`);
            return result;

        } catch (error) {
            console.error('인증 실패:', error);
            return {
                isAuthenticated: false,
                confidence: 0,
                error: error.message
            };
        }
    }

    // 모델 성능 평가
    async evaluateModel(userId, testData) {
        try {
            const model = await this.loadModel(userId);
            if (!model) return null;

            const processedFeatures = this.preprocessData(testData);
            const predictions = model.predict(processedFeatures);
            const confidenceScores = await predictions.data();

            // 메모리 정리
            processedFeatures.dispose();
            predictions.dispose();

            const results = {
                averageConfidence: confidenceScores.reduce((a, b) => a + b, 0) / confidenceScores.length,
                maxConfidence: Math.max(...confidenceScores),
                minConfidence: Math.min(...confidenceScores),
                standardDeviation: this.calculateStandardDeviation(confidenceScores)
            };

            return results;
        } catch (error) {
            console.error('모델 평가 실패:', error);
            return null;
        }
    }

    // 표준편차 계산
    calculateStandardDeviation(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }

    // 모델 정보 가져오기
    getModelInfo(userId) {
        const userHistory = this.history.find(h => h.userId === userId);
        if (!userHistory) return null;

        const lastEpoch = userHistory.history.epoch.length - 1;
        return {
            userId: userId,
            epochs: userHistory.history.epoch.length,
            finalAccuracy: userHistory.history.accuracy[lastEpoch],
            finalLoss: userHistory.history.loss[lastEpoch],
            finalValAccuracy: userHistory.history.val_accuracy[lastEpoch],
            finalValLoss: userHistory.history.val_loss[lastEpoch],
            trainingDate: new Date(userHistory.timestamp).toLocaleString()
        };
    }

    // 모델 삭제
    async deleteModel(userId) {
        try {
            const modelPath = `keystroke_model_${userId}`;
            await tf.io.removeModel(`localStorage://${modelPath}`);
            
            // 히스토리에서도 제거
            this.history = this.history.filter(h => h.userId !== userId);
            
            console.log(`모델이 삭제되었습니다: ${modelPath}`);
            return true;
        } catch (error) {
            console.error('모델 삭제 실패:', error);
            return false;
        }
    }
}

export default KeystrokeModel; 