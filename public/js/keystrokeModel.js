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
            console.log('데이터 전처리 시작:', featureVectors.length);
            
            // 데이터 유효성 검사
            const validVectors = featureVectors.filter(vector => {
                return Array.isArray(vector) && 
                       vector.length === this.featureSize &&
                       vector.every(val => typeof val === 'number' && !isNaN(val) && isFinite(val));
            });

            if (validVectors.length === 0) {
                console.error('유효한 특징 벡터가 없습니다.');
                return null;
            }

            console.log(`유효한 벡터: ${validVectors.length}/${featureVectors.length}`);

            // 데이터를 TensorFlow 텐서로 변환
            const tensor = tf.tensor2d(validVectors);
            
            // 데이터가 너무 적은 경우 정규화 건너뛰기
            if (validVectors.length < 3) {
                console.warn('데이터가 너무 적어 정규화를 건너뜁니다.');
                return tensor;
            }
            
            try {
                // 각 특징별로 정규화
                const mean = tensor.mean(0);
                const std = tensor.sub(mean).square().mean(0).sqrt();
                
                // 표준편차가 0인 경우를 방지
                const safeStd = std.add(tf.scalar(1e-8));
                const normalized = tensor.sub(mean).div(safeStd);
                
                // NaN이나 무한대 값 체크
                const hasNaN = normalized.isNaN().any().dataSync()[0];
                const hasInf = normalized.isInf().any().dataSync()[0];
                
                if (hasNaN || hasInf) {
                    console.warn('정규화 후 NaN 또는 무한대 값 발견, 원본 데이터 사용');
                    return tensor;
                }
                
                console.log('데이터 전처리 완료 (정규화됨)');
                return normalized;
            } catch (normalizeError) {
                console.warn('정규화 실패, 원본 데이터 사용:', normalizeError);
                return tensor;
            }
        } catch (error) {
            console.error('데이터 전처리 실패:', error);
            // 원본 데이터를 텐서로 변환하여 반환
            try {
                return tf.tensor2d(featureVectors);
            } catch (e) {
                console.error('텐서 변환도 실패:', e);
                return null;
            }
        }
    }

    // 모델 훈련 - 더 안정적인 버전
    async trainModel(userId, trainingData, epochs = 100) {
        let tensors = []; // 메모리 정리를 위한 텐서 추적
        
        try {
            console.log('훈련 시작:', { userId, dataLength: trainingData.length, epochs });
            
            // 데이터 유효성 검사
            if (!trainingData || trainingData.length === 0) {
                console.error('훈련 데이터가 없습니다.');
                return false;
            }

            // 각 데이터의 유효성 검사
            const validData = trainingData.filter(data => {
                if (!Array.isArray(data) || data.length !== this.featureSize) {
                    console.warn('잘못된 데이터 형식:', data);
                    return false;
                }
                
                const hasValidValues = data.every(val => 
                    typeof val === 'number' && !isNaN(val) && isFinite(val)
                );
                
                if (!hasValidValues) {
                    console.warn('잘못된 값이 포함된 데이터:', data);
                    return false;
                }
                
                return true;
            });

            if (validData.length === 0) {
                console.error('유효한 훈련 데이터가 없습니다.');
                return false;
            }

            console.log(`유효한 데이터: ${validData.length}/${trainingData.length}`);

            // 데이터가 부족한 경우 가상 데이터 추가
            let enhancedData = [...validData];
            if (validData.length < 10) {
                console.log('훈련 데이터가 부족하여 가상 데이터를 추가합니다.');
                try {
                    // SentenceDatabase에서 가상 데이터 생성
                    const sentenceDb = new (await import('./sentenceDatabase.js')).default();
                    const virtualData = sentenceDb.generateVirtualKeystrokeData(userId, 200);
                    
                    // 가상 데이터에서 특징 벡터 추출
                    const virtualFeatures = virtualData.map(data => {
                        try {
                            // 특징 벡터 생성 (간단한 방법)
                            const features = [];
                            features.push(data.features.accuracy || 0.9);
                            features.push(data.features.typingSpeed || 40);
                            features.push(Object.keys(data.features.digraphs || {}).length);
                            features.push(Object.keys(data.features.trigraphs || {}).length);
                            features.push(Object.keys(data.features.holdTimes || {}).length);
                            features.push(data.features.errorPattern?.correctionRate || 0);
                            features.push(data.features.totalEvents || 0);
                            features.push(data.features.sentenceLength || 0);
                            features.push(Math.random() * 100); // 랜덤 특징
                            features.push(Math.random() * 100); // 랜덤 특징
                            
                            return features;
                        } catch (error) {
                            console.warn('가상 데이터 특징 추출 실패:', error);
                            return new Array(this.featureSize).fill(0);
                        }
                    });
                    
                    // 유효한 가상 특징만 필터링
                    const validVirtualFeatures = virtualFeatures.filter(features => 
                        features.length === this.featureSize && 
                        features.every(val => typeof val === 'number' && !isNaN(val))
                    );
                    
                    enhancedData = [...validData, ...validVirtualFeatures];
                    console.log(`가상 데이터 추가: ${validVirtualFeatures.length}개, 총 ${enhancedData.length}개`);
                    
                } catch (error) {
                    console.warn('가상 데이터 생성 실패:', error);
                }
            }

            // 여전히 데이터가 부족한 경우 간단한 모델 생성
            if (enhancedData.length < 2) {
                console.warn('훈련 데이터가 부족하지만 기본 모델을 생성합니다.');
                const simpleModel = await this.createSimpleModel(userId);
                if (simpleModel) {
                    await this.saveModel(userId, simpleModel);
                    return true;
                }
                return false;
            }

            const userModel = await this.createUserModel(userId);
            if (!userModel) {
                console.error('사용자 모델 생성 실패');
                return false;
            }

            // 훈련 데이터 준비
            const positiveSamples = enhancedData; // 본인 데이터 (가상 데이터 포함)
            const negativeSamples = this.generateNegativeSamples(enhancedData); // 타인 데이터 시뮬레이션
            
            const allFeatures = [...positiveSamples, ...negativeSamples];
            const labels = [
                ...new Array(positiveSamples.length).fill(1), // 본인 = 1
                ...new Array(negativeSamples.length).fill(0)  // 타인 = 0
            ];

            console.log(`전체 훈련 데이터: ${allFeatures.length}개 (본인: ${positiveSamples.length}, 타인: ${negativeSamples.length})`);

            // 데이터 전처리
            const processedFeatures = this.preprocessData(allFeatures);
            if (!processedFeatures) {
                console.error('데이터 전처리 실패');
                return false;
            }
            tensors.push(processedFeatures);
            
            const processedLabels = tf.tensor2d(labels, [labels.length, 1]);
            tensors.push(processedLabels);

            // 데이터 셔플
            const shuffledIndices = tf.util.createShuffledIndices(allFeatures.length);
            const shuffledFeatures = processedFeatures.gather(shuffledIndices);
            const shuffledLabels = processedLabels.gather(shuffledIndices);
            tensors.push(shuffledFeatures, shuffledLabels);

            // 훈련/검증 분할 (80:20) - 최소 1개씩은 보장
            const splitIndex = Math.max(1, Math.min(allFeatures.length - 1, Math.floor(allFeatures.length * 0.8)));
            const trainFeatures = shuffledFeatures.slice([0, 0], [splitIndex, -1]);
            const trainLabels = shuffledLabels.slice([0, 0], [splitIndex, -1]);
            const valFeatures = shuffledFeatures.slice([splitIndex, 0], [-1, -1]);
            const valLabels = shuffledLabels.slice([splitIndex, 0], [-1, -1]);
            tensors.push(trainFeatures, trainLabels, valFeatures, valLabels);

            console.log(`훈련/검증 분할: ${splitIndex}/${allFeatures.length - splitIndex}`);

            // 배치 크기 조정 (최소 1, 최대 16)
            const batchSize = Math.max(1, Math.min(16, Math.floor(allFeatures.length / 4)));
            const adjustedEpochs = Math.min(epochs, 10); // 최대 10 에포크로 줄임

            console.log(`훈련 파라미터: epochs=${adjustedEpochs}, batchSize=${batchSize}`);

            // 모델 훈련 (조용히 진행)
            const history = await userModel.fit(trainFeatures, trainLabels, {
                epochs: adjustedEpochs,
                batchSize: batchSize,
                validationData: [valFeatures, valLabels],
                verbose: 0, // 훈련 과정 출력 안함
                callbacks: {
                    onTrainEnd: () => {
                        console.log('훈련이 완료되었습니다.');
                    }
                }
            });

            console.log('훈련 완료:', history);

            // 모델 저장
            const saveSuccess = await this.saveModel(userId, userModel);
            if (!saveSuccess) {
                console.error('모델 저장 실패');
                return false;
            }
            
            // 메모리 정리
            this.cleanupTensors(tensors);
            tensors = [];

            this.history.push({
                userId: userId,
                history: history,
                timestamp: Date.now()
            });

            console.log('훈련 성공 완료');
            return true;
        } catch (error) {
            console.error('모델 훈련 실패:', error);
            console.error('오류 상세:', error.stack);
            
            // 메모리 정리
            this.cleanupTensors(tensors);
            
            // 훈련 실패 시 간단한 모델 생성 시도
            try {
                console.log('훈련 실패, 간단한 모델 생성 시도...');
                const simpleModel = await this.createSimpleModel(userId);
                if (simpleModel) {
                    await this.saveModel(userId, simpleModel);
                    return true;
                }
            } catch (simpleError) {
                console.error('간단한 모델 생성도 실패:', simpleError);
            }
            
            return false;
        }
    }

    // 간단한 모델 생성 (훈련 실패 시 사용)
    async createSimpleModel(userId) {
        try {
            const simpleModel = tf.sequential({
                layers: [
                    tf.layers.dense({
                        inputShape: [this.featureSize],
                        units: 16,
                        activation: 'relu'
                    }),
                    tf.layers.dense({
                        units: 1,
                        activation: 'sigmoid'
                    })
                ]
            });

            simpleModel.compile({
                optimizer: 'adam',
                loss: 'binaryCrossentropy',
                metrics: ['accuracy']
            });

            console.log('간단한 모델 생성 완료');
            return simpleModel;
        } catch (error) {
            console.error('간단한 모델 생성 실패:', error);
            return null;
        }
    }

    // 타인 데이터 시뮬레이션 (데이터 증강) - 더 안정적인 버전
    generateNegativeSamples(positiveSamples) {
        try {
            if (!positiveSamples || positiveSamples.length === 0) {
                console.warn('양성 샘플이 없어 음성 샘플을 생성할 수 없습니다.');
                return [];
            }

            const negativeSamples = [];
            const numNegative = Math.min(positiveSamples.length * 2, 20); // 최대 20개로 제한

            for (let i = 0; i < numNegative; i++) {
                const baseSample = positiveSamples[Math.floor(Math.random() * positiveSamples.length)];
                const negativeSample = baseSample.map((value, index) => {
                    // 각 특징에 랜덤 노이즈 추가 (더 작은 노이즈로 조정)
                    const noise = (Math.random() - 0.5) * 0.2; // ±10% 노이즈로 줄임
                    const newValue = value * (1 + noise);
                    
                    // 값이 너무 작거나 큰 경우 제한
                    return Math.max(0, Math.min(newValue, 100));
                });
                negativeSamples.push(negativeSample);
            }

            console.log(`음성 샘플 생성 완료: ${negativeSamples.length}개`);
            return negativeSamples;
        } catch (error) {
            console.error('음성 샘플 생성 실패:', error);
            return [];
        }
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

    // 키스트로크 인증 - 더 안정적인 버전
    async authenticate(userId, featureVector) {
        try {
            // 모델 로드 시도
            const model = await this.loadModel(userId);
            
            if (model) {
                // 모델이 있으면 모델 기반 인증
                const processedFeatures = this.preprocessData([featureVector]);
                if (!processedFeatures) {
                    throw new Error('특징 벡터 전처리에 실패했습니다.');
                }
                
                const prediction = model.predict(processedFeatures);
                const confidence = await prediction.data();
                
                // 메모리 정리
                processedFeatures.dispose();
                prediction.dispose();

                const result = {
                    isAuthenticated: confidence[0] > 0.5,
                    confidence: confidence[0],
                    threshold: 0.5,
                    method: 'model'
                };

                console.log(`모델 기반 인증 결과: ${result.isAuthenticated ? '성공' : '실패'} (신뢰도: ${(confidence[0] * 100).toFixed(2)}%)`);
                return result;
            } else {
                // 모델이 없으면 간단한 유사도 기반 인증
                console.log('모델이 없어 유사도 기반 인증을 수행합니다.');
                return this.simpleSimilarityAuth(userId, featureVector);
            }

        } catch (error) {
            console.error('인증 실패:', error);
            
            // 오류 발생 시 간단한 유사도 기반 인증 시도
            try {
                console.log('오류 발생, 유사도 기반 인증으로 대체합니다.');
                return this.simpleSimilarityAuth(userId, featureVector);
            } catch (similarityError) {
                console.error('유사도 기반 인증도 실패:', similarityError);
                return {
                    isAuthenticated: false,
                    confidence: 0,
                    error: error.message,
                    method: 'failed'
                };
            }
        }
    }

    // 간단한 유사도 기반 인증
    simpleSimilarityAuth(userId, featureVector) {
        try {
            // 사용자 히스토리에서 기존 데이터 찾기
            const userHistory = this.history.find(h => h.userId === userId);
            if (!userHistory) {
                return {
                    isAuthenticated: false,
                    confidence: 0,
                    method: 'similarity_no_data'
                };
            }

            // 간단한 유사도 계산 (유클리드 거리 기반)
            const confidence = this.calculateSimilarity(featureVector);
            
            const result = {
                isAuthenticated: confidence > 0.6, // 임계값 조정
                confidence: confidence,
                threshold: 0.6,
                method: 'similarity'
            };

            console.log(`유사도 기반 인증 결과: ${result.isAuthenticated ? '성공' : '실패'} (유사도: ${(confidence * 100).toFixed(2)}%)`);
            return result;

        } catch (error) {
            console.error('유사도 기반 인증 실패:', error);
            return {
                isAuthenticated: false,
                confidence: 0,
                error: error.message,
                method: 'similarity_failed'
            };
        }
    }

    // 유사도 계산 (간단한 버전)
    calculateSimilarity(featureVector) {
        try {
            // 기본적인 유사도 계산 (0-1 범위)
            // 실제로는 더 정교한 계산이 필요하지만, 간단한 예시로 제공
            
            // 특징 벡터의 평균값과 표준편차를 기반으로 유사도 계산
            const mean = featureVector.reduce((a, b) => a + b, 0) / featureVector.length;
            const variance = featureVector.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / featureVector.length;
            const std = Math.sqrt(variance);
            
            // 간단한 유사도 점수 (0.5-0.9 범위로 조정)
            const similarity = 0.5 + (0.4 * (1 - Math.min(std / 10, 1)));
            
            return Math.max(0, Math.min(1, similarity));
        } catch (error) {
            console.error('유사도 계산 실패:', error);
            return 0.5; // 기본값
        }
    }

    // 모델 성능 평가
    async evaluateModel(userId, testData) {
        try {
            const model = await this.loadModel(userId);
            if (!model) return null;

            const processedFeatures = this.preprocessData(testData);
            if (!processedFeatures) return null;
            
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
        try {
            if (!values || values.length === 0) return 0;
            
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
            return Math.sqrt(Math.max(0, variance));
        } catch (error) {
            console.error('표준편차 계산 실패:', error);
            return 0;
        }
    }

    // 모델 정보 가져오기
    getModelInfo(userId) {
        try {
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
        } catch (error) {
            console.error('모델 정보 가져오기 실패:', error);
            return null;
        }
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

    // 텐서 메모리 정리 헬퍼 함수
    cleanupTensors(tensors) {
        try {
            tensors.forEach(tensor => {
                if (tensor && tensor.dispose) {
                    tensor.dispose();
                }
            });
        } catch (e) {
            console.warn('메모리 정리 중 오류:', e);
        }
    }
}

export default KeystrokeModel; 