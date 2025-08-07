class KeystrokeAnalyzer {
    constructor() {
        this.keystrokeData = [];
        this.startTime = null;
        this.currentSentence = '';
        this.isRecording = false;
    }

    // 키스트로크 데이터 수집 시작
    startRecording(sentence) {
        try {
            this.keystrokeData = [];
            this.currentSentence = sentence || '';
            this.startTime = Date.now();
            this.isRecording = true;
            console.log('키스트로크 기록 시작:', sentence);
        } catch (error) {
            console.error('키스트로크 기록 시작 실패:', error);
            this.isRecording = false;
        }
    }

    // 키 다운 이벤트 기록
    recordKeyDown(key, timestamp) {
        try {
            if (!this.isRecording) return;
            
            this.keystrokeData.push({
                type: 'keydown',
                key: key,
                timestamp: timestamp || Date.now(),
                sentence: this.currentSentence
            });
        } catch (error) {
            console.error('키 다운 기록 실패:', error);
        }
    }

    // 키 업 이벤트 기록
    recordKeyUp(key, timestamp) {
        try {
            if (!this.isRecording) return;
            
            this.keystrokeData.push({
                type: 'keyup',
                key: key,
                timestamp: timestamp || Date.now(),
                sentence: this.currentSentence
            });
        } catch (error) {
            console.error('키 업 기록 실패:', error);
        }
    }

    // 키스트로크 데이터 수집 종료
    stopRecording() {
        try {
            this.isRecording = false;
            console.log('키스트로크 기록 종료, 데이터 개수:', this.keystrokeData.length);
            return this.keystrokeData;
        } catch (error) {
            console.error('키스트로크 기록 종료 실패:', error);
            return [];
        }
    }

    // 키스트로크 특징 추출
    extractFeatures() {
        try {
            if (!this.keystrokeData || this.keystrokeData.length === 0) {
                console.warn('키스트로크 데이터가 없습니다.');
                return this.getDefaultFeatures();
            }

            if (this.keystrokeData.length < 4) {
                console.warn('키스트로크 데이터가 너무 적습니다:', this.keystrokeData.length);
                return this.getDefaultFeatures();
            }

            const features = {
                // 기본 타이핑 통계
                totalTime: Math.max(0, this.keystrokeData[this.keystrokeData.length - 1].timestamp - this.keystrokeData[0].timestamp),
                totalKeystrokes: Math.max(1, this.keystrokeData.length / 2), // keydown + keyup 쌍
                
                // 키 간격 (digraphs, trigraphs)
                digraphs: this.calculateDigraphs(),
                trigraphs: this.calculateTrigraphs(),
                
                // 키 누름 시간 (hold time)
                holdTimes: this.calculateHoldTimes(),
                
                // 키 간 전환 시간 (flight time)
                flightTimes: this.calculateFlightTimes(),
                
                // 타이핑 리듬 패턴
                rhythmPattern: this.calculateRhythmPattern(),
                
                // 오타 패턴
                errorPattern: this.calculateErrorPattern()
            };

            console.log('추출된 특징:', features);
            return features;
        } catch (error) {
            console.error('특징 추출 실패:', error);
            return this.getDefaultFeatures();
        }
    }

    // 기본 특징 반환 (오류 시 사용)
    getDefaultFeatures() {
        return {
            totalTime: 0,
            totalKeystrokes: 0,
            digraphs: {},
            trigraphs: {},
            holdTimes: {},
            flightTimes: { average: 0, min: 0, max: 0, std: 0 },
            rhythmPattern: { average: 0, variance: 0, rhythmConsistency: 0 },
            errorPattern: { accuracy: 0, errorRate: 0, correctionPattern: { count: 0, frequency: 0, patterns: [] } }
        };
    }

    // 두 글자 조합 (digraph) 분석
    calculateDigraphs() {
        try {
            const digraphs = {};
            const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
            
            if (keydowns.length < 2) {
                return {};
            }
            
            for (let i = 0; i < keydowns.length - 1; i++) {
                const current = keydowns[i];
                const next = keydowns[i + 1];
                const digraph = current.key + next.key;
                const interval = Math.max(0, next.timestamp - current.timestamp);
                
                if (!digraphs[digraph]) {
                    digraphs[digraph] = [];
                }
                digraphs[digraph].push(interval);
            }

            // 각 digraph의 평균 시간 계산
            const avgDigraphs = {};
            for (const [digraph, times] of Object.entries(digraphs)) {
                if (times.length > 0) {
                    avgDigraphs[digraph] = times.reduce((a, b) => a + b, 0) / times.length;
                }
            }

            return avgDigraphs;
        } catch (error) {
            console.error('Digraph 계산 실패:', error);
            return {};
        }
    }

    // 세 글자 조합 (trigraph) 분석
    calculateTrigraphs() {
        try {
            const trigraphs = {};
            const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
            
            if (keydowns.length < 3) {
                return {};
            }
            
            for (let i = 0; i < keydowns.length - 2; i++) {
                const first = keydowns[i];
                const second = keydowns[i + 1];
                const third = keydowns[i + 2];
                const trigraph = first.key + second.key + third.key;
                const interval1 = Math.max(0, second.timestamp - first.timestamp);
                const interval2 = Math.max(0, third.timestamp - second.timestamp);
                
                if (!trigraphs[trigraph]) {
                    trigraphs[trigraph] = { interval1: [], interval2: [] };
                }
                trigraphs[trigraph].interval1.push(interval1);
                trigraphs[trigraph].interval2.push(interval2);
            }

            // 각 trigraph의 평균 시간 계산
            const avgTrigraphs = {};
            for (const [trigraph, intervals] of Object.entries(trigraphs)) {
                if (intervals.interval1.length > 0 && intervals.interval2.length > 0) {
                    avgTrigraphs[trigraph] = {
                        interval1: intervals.interval1.reduce((a, b) => a + b, 0) / intervals.interval1.length,
                        interval2: intervals.interval2.reduce((a, b) => a + b, 0) / intervals.interval2.length
                    };
                }
            }

            return avgTrigraphs;
        } catch (error) {
            console.error('Trigraph 계산 실패:', error);
            return {};
        }
    }

    // 키 누름 시간 (hold time) 계산
    calculateHoldTimes() {
        try {
            const holdTimes = {};
            const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
            const keyups = this.keystrokeData.filter(k => k.type === 'keyup');
            
            for (const keydown of keydowns) {
                const keyup = keyups.find(k => k.key === keydown.key && k.timestamp > keydown.timestamp);
                if (keyup) {
                    const holdTime = Math.max(0, keyup.timestamp - keydown.timestamp);
                    if (!holdTimes[keydown.key]) {
                        holdTimes[keydown.key] = [];
                    }
                    holdTimes[keydown.key].push(holdTime);
                }
            }

            // 각 키의 평균 누름 시간 계산
            const avgHoldTimes = {};
            for (const [key, times] of Object.entries(holdTimes)) {
                if (times.length > 0) {
                    avgHoldTimes[key] = times.reduce((a, b) => a + b, 0) / times.length;
                }
            }

            return avgHoldTimes;
        } catch (error) {
            console.error('Hold time 계산 실패:', error);
            return {};
        }
    }

    // 키 간 전환 시간 (flight time) 계산
    calculateFlightTimes() {
        try {
            const flightTimes = [];
            const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
            
            if (keydowns.length < 2) {
                return { average: 0, min: 0, max: 0, std: 0 };
            }
            
            for (let i = 0; i < keydowns.length - 1; i++) {
                const current = keydowns[i];
                const next = keydowns[i + 1];
                const flightTime = Math.max(0, next.timestamp - current.timestamp);
                flightTimes.push(flightTime);
            }

            if (flightTimes.length === 0) {
                return { average: 0, min: 0, max: 0, std: 0 };
            }

            return {
                average: flightTimes.reduce((a, b) => a + b, 0) / flightTimes.length,
                min: Math.min(...flightTimes),
                max: Math.max(...flightTimes),
                std: this.calculateStandardDeviation(flightTimes)
            };
        } catch (error) {
            console.error('Flight time 계산 실패:', error);
            return { average: 0, min: 0, max: 0, std: 0 };
        }
    }

    // 타이핑 리듬 패턴 분석
    calculateRhythmPattern() {
        try {
            const intervals = [];
            const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
            
            if (keydowns.length < 2) {
                return { average: 0, variance: 0, rhythmConsistency: 0 };
            }
            
            for (let i = 0; i < keydowns.length - 1; i++) {
                const interval = Math.max(0, keydowns[i + 1].timestamp - keydowns[i].timestamp);
                intervals.push(interval);
            }

            if (intervals.length === 0) {
                return { average: 0, variance: 0, rhythmConsistency: 0 };
            }

            return {
                average: intervals.reduce((a, b) => a + b, 0) / intervals.length,
                variance: this.calculateVariance(intervals),
                rhythmConsistency: this.calculateRhythmConsistency(intervals)
            };
        } catch (error) {
            console.error('리듬 패턴 계산 실패:', error);
            return { average: 0, variance: 0, rhythmConsistency: 0 };
        }
    }

    // 오타 패턴 분석
    calculateErrorPattern() {
        try {
            // 실제 입력된 텍스트와 목표 텍스트 비교
            const typedText = this.keystrokeData
                .filter(k => k.type === 'keydown' && k.key.length === 1)
                .map(k => k.key)
                .join('');

            const targetText = (this.currentSentence || '').replace(/\s/g, '');
            
            return {
                accuracy: this.calculateAccuracy(typedText, targetText),
                errorRate: this.calculateErrorRate(typedText, targetText),
                correctionPattern: this.analyzeCorrectionPattern()
            };
        } catch (error) {
            console.error('오타 패턴 계산 실패:', error);
            return {
                accuracy: 0,
                errorRate: 0,
                correctionPattern: { count: 0, frequency: 0, patterns: [] }
            };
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

    // 분산 계산
    calculateVariance(values) {
        try {
            if (!values || values.length === 0) return 0;
            
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            return values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
        } catch (error) {
            console.error('분산 계산 실패:', error);
            return 0;
        }
    }

    // 리듬 일관성 계산
    calculateRhythmConsistency(intervals) {
        try {
            if (!intervals || intervals.length < 2) return 0;
            
            const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
            if (mean === 0) return 0;
            
            const deviations = intervals.map(interval => Math.abs(interval - mean));
            const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
            
            const consistency = 1 - (avgDeviation / mean); // 높을수록 일관성 있음
            return Math.max(0, Math.min(1, consistency)); // 0-1 범위로 제한
        } catch (error) {
            console.error('리듬 일관성 계산 실패:', error);
            return 0;
        }
    }

    // 정확도 계산
    calculateAccuracy(typed, target) {
        try {
            if (!target || target.length === 0) return 0;
            
            let correct = 0;
            const minLength = Math.min(typed.length, target.length);
            for (let i = 0; i < minLength; i++) {
                if (typed[i] === target[i]) correct++;
            }
            
            return correct / target.length;
        } catch (error) {
            console.error('정확도 계산 실패:', error);
            return 0;
        }
    }

    // 오타율 계산
    calculateErrorRate(typed, target) {
        try {
            return 1 - this.calculateAccuracy(typed, target);
        } catch (error) {
            console.error('오타율 계산 실패:', error);
            return 0;
        }
    }

    // 수정 패턴 분석
    analyzeCorrectionPattern() {
        try {
            const corrections = [];
            const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
            
            for (let i = 0; i < keydowns.length - 1; i++) {
                if (keydowns[i].key === 'Backspace') {
                    corrections.push({
                        position: i,
                        context: keydowns.slice(Math.max(0, i - 3), i + 1)
                    });
                }
            }
            
            return {
                count: corrections.length,
                frequency: keydowns.length > 0 ? corrections.length / keydowns.length : 0,
                patterns: corrections
            };
        } catch (error) {
            console.error('수정 패턴 분석 실패:', error);
            return { count: 0, frequency: 0, patterns: [] };
        }
    }

    // 특징 벡터 생성
    createFeatureVector() {
        try {
            const features = this.extractFeatures();
            if (!features) {
                console.warn('특징 추출 실패, 기본 벡터 사용');
                return new Array(10).fill(0);
            }

            const vector = [];

            // 기본 통계 (정규화)
            const totalTime = features.totalTime || 0;
            const totalKeystrokes = features.totalKeystrokes || 0;
            vector.push(Math.min(totalTime / 1000, 100)); // 초 단위로 정규화, 최대 100초
            vector.push(Math.min(totalKeystrokes / 100, 10)); // 정규화, 최대 10
            
            // 평균 키 누름 시간
            const holdTimes = Object.values(features.holdTimes || {});
            const avgHoldTime = holdTimes.length > 0 ? 
                holdTimes.reduce((a, b) => a + b, 0) / holdTimes.length : 0;
            vector.push(Math.min(avgHoldTime / 1000, 2)); // 초 단위로 정규화, 최대 2초
            
            // 평균 키 간격
            const flightAvg = features.flightTimes?.average || 0;
            const flightStd = features.flightTimes?.std || 0;
            vector.push(Math.min(flightAvg / 1000, 5)); // 초 단위로 정규화, 최대 5초
            vector.push(Math.min(flightStd / 1000, 2)); // 초 단위로 정규화, 최대 2초
            
            // 리듬 패턴
            const rhythmAvg = features.rhythmPattern?.average || 0;
            const rhythmConsistency = features.rhythmPattern?.rhythmConsistency || 0;
            vector.push(Math.min(rhythmAvg / 1000, 3)); // 초 단위로 정규화, 최대 3초
            vector.push(Math.max(0, Math.min(rhythmConsistency, 1))); // 0-1 범위로 제한
            
            // 오타 패턴
            const accuracy = features.errorPattern?.accuracy || 0;
            const errorRate = features.errorPattern?.errorRate || 0;
            const correctionFreq = features.errorPattern?.correctionPattern?.frequency || 0;
            vector.push(Math.max(0, Math.min(accuracy, 1))); // 0-1 범위로 제한
            vector.push(Math.max(0, Math.min(errorRate, 1))); // 0-1 범위로 제한
            vector.push(Math.min(correctionFreq, 1)); // 0-1 범위로 제한
            
            // NaN이나 무한대 값 체크 및 수정
            for (let i = 0; i < vector.length; i++) {
                if (isNaN(vector[i]) || !isFinite(vector[i])) {
                    vector[i] = 0;
                }
            }
            
            // 벡터 크기가 10개가 되도록 조정
            while (vector.length < 10) {
                vector.push(0);
            }
            if (vector.length > 10) {
                vector.splice(10);
            }
            
            // 최종 유효성 검사
            const isValid = vector.length === 10 && 
                           vector.every(val => typeof val === 'number' && !isNaN(val) && isFinite(val));
            
            if (!isValid) {
                console.error('생성된 특징 벡터가 유효하지 않습니다:', vector);
                return new Array(10).fill(0);
            }
            
            console.log('생성된 특징 벡터:', vector);
            return vector;
            
        } catch (error) {
            console.error('특징 벡터 생성 실패:', error);
            // 기본값으로 10개 특징 벡터 반환
            return new Array(10).fill(0);
        }
    }
}

export default KeystrokeAnalyzer; 