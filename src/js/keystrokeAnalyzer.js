class KeystrokeAnalyzer {
    constructor() {
        this.keystrokeData = [];
        this.startTime = null;
        this.currentSentence = '';
        this.isRecording = false;
    }

    // 키스트로크 데이터 수집 시작
    startRecording(sentence) {
        this.keystrokeData = [];
        this.currentSentence = sentence;
        this.startTime = Date.now();
        this.isRecording = true;
    }

    // 키 다운 이벤트 기록
    recordKeyDown(key, timestamp) {
        if (!this.isRecording) return;
        
        this.keystrokeData.push({
            type: 'keydown',
            key: key,
            timestamp: timestamp,
            sentence: this.currentSentence
        });
    }

    // 키 업 이벤트 기록
    recordKeyUp(key, timestamp) {
        if (!this.isRecording) return;
        
        this.keystrokeData.push({
            type: 'keyup',
            key: key,
            timestamp: timestamp,
            sentence: this.currentSentence
        });
    }

    // 키스트로크 데이터 수집 종료
    stopRecording() {
        this.isRecording = false;
        return this.keystrokeData;
    }

    // 키스트로크 특징 추출
    extractFeatures() {
        if (this.keystrokeData.length === 0) return null;

        const features = {
            // 기본 타이핑 통계
            totalTime: this.keystrokeData[this.keystrokeData.length - 1].timestamp - this.keystrokeData[0].timestamp,
            totalKeystrokes: this.keystrokeData.length / 2, // keydown + keyup 쌍
            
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

        return features;
    }

    // 두 글자 조합 (digraph) 분석
    calculateDigraphs() {
        const digraphs = {};
        const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
        
        for (let i = 0; i < keydowns.length - 1; i++) {
            const current = keydowns[i];
            const next = keydowns[i + 1];
            const digraph = current.key + next.key;
            const interval = next.timestamp - current.timestamp;
            
            if (!digraphs[digraph]) {
                digraphs[digraph] = [];
            }
            digraphs[digraph].push(interval);
        }

        // 각 digraph의 평균 시간 계산
        const avgDigraphs = {};
        for (const [digraph, times] of Object.entries(digraphs)) {
            avgDigraphs[digraph] = times.reduce((a, b) => a + b, 0) / times.length;
        }

        return avgDigraphs;
    }

    // 세 글자 조합 (trigraph) 분석
    calculateTrigraphs() {
        const trigraphs = {};
        const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
        
        for (let i = 0; i < keydowns.length - 2; i++) {
            const first = keydowns[i];
            const second = keydowns[i + 1];
            const third = keydowns[i + 2];
            const trigraph = first.key + second.key + third.key;
            const interval1 = second.timestamp - first.timestamp;
            const interval2 = third.timestamp - second.timestamp;
            
            if (!trigraphs[trigraph]) {
                trigraphs[trigraph] = { interval1: [], interval2: [] };
            }
            trigraphs[trigraph].interval1.push(interval1);
            trigraphs[trigraph].interval2.push(interval2);
        }

        // 각 trigraph의 평균 시간 계산
        const avgTrigraphs = {};
        for (const [trigraph, intervals] of Object.entries(trigraphs)) {
            avgTrigraphs[trigraph] = {
                interval1: intervals.interval1.reduce((a, b) => a + b, 0) / intervals.interval1.length,
                interval2: intervals.interval2.reduce((a, b) => a + b, 0) / intervals.interval2.length
            };
        }

        return avgTrigraphs;
    }

    // 키 누름 시간 (hold time) 계산
    calculateHoldTimes() {
        const holdTimes = {};
        const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
        const keyups = this.keystrokeData.filter(k => k.type === 'keyup');
        
        for (const keydown of keydowns) {
            const keyup = keyups.find(k => k.key === keydown.key && k.timestamp > keydown.timestamp);
            if (keyup) {
                const holdTime = keyup.timestamp - keydown.timestamp;
                if (!holdTimes[keydown.key]) {
                    holdTimes[keydown.key] = [];
                }
                holdTimes[keydown.key].push(holdTime);
            }
        }

        // 각 키의 평균 누름 시간 계산
        const avgHoldTimes = {};
        for (const [key, times] of Object.entries(holdTimes)) {
            avgHoldTimes[key] = times.reduce((a, b) => a + b, 0) / times.length;
        }

        return avgHoldTimes;
    }

    // 키 간 전환 시간 (flight time) 계산
    calculateFlightTimes() {
        const flightTimes = [];
        const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
        
        for (let i = 0; i < keydowns.length - 1; i++) {
            const current = keydowns[i];
            const next = keydowns[i + 1];
            const flightTime = next.timestamp - current.timestamp;
            flightTimes.push(flightTime);
        }

        return {
            average: flightTimes.reduce((a, b) => a + b, 0) / flightTimes.length,
            min: Math.min(...flightTimes),
            max: Math.max(...flightTimes),
            std: this.calculateStandardDeviation(flightTimes)
        };
    }

    // 타이핑 리듬 패턴 분석
    calculateRhythmPattern() {
        const intervals = [];
        const keydowns = this.keystrokeData.filter(k => k.type === 'keydown');
        
        for (let i = 0; i < keydowns.length - 1; i++) {
            intervals.push(keydowns[i + 1].timestamp - keydowns[i].timestamp);
        }

        return {
            average: intervals.reduce((a, b) => a + b, 0) / intervals.length,
            variance: this.calculateVariance(intervals),
            rhythmConsistency: this.calculateRhythmConsistency(intervals)
        };
    }

    // 오타 패턴 분석
    calculateErrorPattern() {
        // 실제 입력된 텍스트와 목표 텍스트 비교
        const typedText = this.keystrokeData
            .filter(k => k.type === 'keydown' && k.key.length === 1)
            .map(k => k.key)
            .join('');

        const targetText = this.currentSentence.replace(/\s/g, '');
        
        return {
            accuracy: this.calculateAccuracy(typedText, targetText),
            errorRate: this.calculateErrorRate(typedText, targetText),
            correctionPattern: this.analyzeCorrectionPattern()
        };
    }

    // 표준편차 계산
    calculateStandardDeviation(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }

    // 분산 계산
    calculateVariance(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        return values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    }

    // 리듬 일관성 계산
    calculateRhythmConsistency(intervals) {
        if (intervals.length < 2) return 0;
        
        const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const deviations = intervals.map(interval => Math.abs(interval - mean));
        const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
        
        return 1 - (avgDeviation / mean); // 높을수록 일관성 있음
    }

    // 정확도 계산
    calculateAccuracy(typed, target) {
        if (target.length === 0) return 0;
        
        let correct = 0;
        const minLength = Math.min(typed.length, target.length);
        
        for (let i = 0; i < minLength; i++) {
            if (typed[i] === target[i]) correct++;
        }
        
        return correct / target.length;
    }

    // 오타율 계산
    calculateErrorRate(typed, target) {
        return 1 - this.calculateAccuracy(typed, target);
    }

    // 수정 패턴 분석
    analyzeCorrectionPattern() {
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
            frequency: corrections.length / keydowns.length,
            patterns: corrections
        };
    }

    // 특징 벡터 생성 (머신러닝 모델용)
    createFeatureVector() {
        const features = this.extractFeatures();
        if (!features) return null;

        const vector = [];
        
        // 기본 통계
        vector.push(features.totalTime);
        vector.push(features.totalKeystrokes);
        
        // 평균 키 누름 시간
        const avgHoldTime = Object.values(features.holdTimes).reduce((a, b) => a + b, 0) / Object.keys(features.holdTimes).length;
        vector.push(avgHoldTime);
        
        // 평균 키 간격
        vector.push(features.flightTimes.average);
        vector.push(features.flightTimes.std);
        
        // 리듬 패턴
        vector.push(features.rhythmPattern.average);
        vector.push(features.rhythmPattern.rhythmConsistency);
        
        // 오타 패턴
        vector.push(features.errorPattern.accuracy);
        vector.push(features.errorPattern.errorRate);
        vector.push(features.errorPattern.correctionPattern.frequency);
        
        return vector;
    }
}

export default KeystrokeAnalyzer; 