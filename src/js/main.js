import KeystrokeAnalyzer from './keystrokeAnalyzer.js';
import KeystrokeModel from './keystrokeModel.js';
import SentenceDatabase from './sentenceDatabase.js';

class KeystrokeBiometricsApp {
    constructor() {
        this.analyzer = new KeystrokeAnalyzer();
        this.model = new KeystrokeModel();
        this.sentenceDB = new SentenceDatabase();
        
        this.currentUser = null;
        this.currentMode = 'idle'; // 'registration', 'authentication', 'idle'
        this.registrationData = [];
        this.currentSentenceIndex = 0;
        this.registrationSentences = [];
        this.authenticationSentence = '';
        
        this.typingStats = {
            startTime: null,
            endTime: null,
            accuracy: 0,
            speed: 0,
            errors: 0
        };
        
        this.initializeApp();
    }

    async initializeApp() {
        try {
            // TensorFlow.js 초기화
            await tf.ready();
            console.log('TensorFlow.js가 초기화되었습니다.');
            
            // 모델 초기화
            await this.model.initializeModel();
            
            // 이벤트 리스너 설정
            this.setupEventListeners();
            
            console.log('키스트로크 생체인식 시스템이 초기화되었습니다.');
        } catch (error) {
            console.error('앱 초기화 실패:', error);
            this.showError('시스템 초기화에 실패했습니다.');
        }
    }

    setupEventListeners() {
        // 등록 폼 이벤트
        document.getElementById('registration-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.startRegistration();
        });

        // 로그인 폼 이벤트
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.startAuthentication();
        });

        // 다음 문장 버튼 이벤트
        document.getElementById('next-sentence').addEventListener('click', () => {
            this.nextRegistrationSentence();
        });

        // 인증 버튼 이벤트
        document.getElementById('authenticate').addEventListener('click', () => {
            this.performAuthentication();
        });

        // 다시 시작 버튼 이벤트
        document.getElementById('restart').addEventListener('click', () => {
            this.resetApp();
        });

        // 키보드 이벤트 리스너
        this.setupKeyboardListeners();
    }

    setupKeyboardListeners() {
        const inputText = document.getElementById('input-text');
        const authInputText = document.getElementById('auth-input-text');

        // 등록 모드 키보드 이벤트
        inputText.addEventListener('keydown', (e) => {
            if (this.currentMode === 'registration') {
                this.analyzer.recordKeyDown(e.key, Date.now());
                this.updateTypingStats();
            }
        });

        inputText.addEventListener('keyup', (e) => {
            if (this.currentMode === 'registration') {
                this.analyzer.recordKeyUp(e.key, Date.now());
            }
        });

        inputText.addEventListener('input', () => {
            if (this.currentMode === 'registration') {
                this.updateTypingStats();
            }
        });

        // 인증 모드 키보드 이벤트
        authInputText.addEventListener('keydown', (e) => {
            if (this.currentMode === 'authentication') {
                this.analyzer.recordKeyDown(e.key, Date.now());
                this.updateAuthTypingStats();
            }
        });

        authInputText.addEventListener('keyup', (e) => {
            if (this.currentMode === 'authentication') {
                this.analyzer.recordKeyUp(e.key, Date.now());
            }
        });

        authInputText.addEventListener('input', () => {
            if (this.currentMode === 'authentication') {
                this.updateAuthTypingStats();
            }
        });
    }

    // 사용자 등록 시작
    async startRegistration() {
        const username = document.getElementById('reg-username').value.trim();
        
        if (!username) {
            this.showError('아이디를 입력해주세요.');
            return;
        }

        // 사용자 존재 여부 확인
        const existingUser = await this.checkUserExists(username);
        if (existingUser) {
            this.showError('이미 등록된 사용자입니다.');
            return;
        }

        this.currentUser = username;
        this.currentMode = 'registration';
        this.registrationData = [];
        this.currentSentenceIndex = 0;
        
        // 5개의 랜덤 문장 선택
        this.registrationSentences = this.sentenceDB.getRandomSentences(5);
        
        // 등록 섹션 숨기고 키스트로크 등록 섹션 표시
        this.hideSection('registration-section');
        this.showSection('keystroke-registration');
        
        // 첫 번째 문장 시작
        this.startRegistrationSentence();
    }

    // 등록 문장 시작
    startRegistrationSentence() {
        if (this.currentSentenceIndex >= this.registrationSentences.length) {
            this.completeRegistration();
            return;
        }

        const sentence = this.registrationSentences[this.currentSentenceIndex];
        const targetText = document.getElementById('target-text');
        const inputText = document.getElementById('input-text');
        
        targetText.textContent = sentence;
        inputText.value = '';
        inputText.disabled = false;
        inputText.focus();
        
        // 진행률 업데이트
        this.updateProgress();
        
        // 키스트로크 분석 시작
        this.analyzer.startRecording(sentence);
        this.typingStats.startTime = Date.now();
        
        // 다음 문장 버튼 비활성화
        document.getElementById('next-sentence').disabled = true;
    }

    // 다음 등록 문장으로 이동
    nextRegistrationSentence() {
        // 현재 문장 데이터 저장
        const currentData = this.analyzer.stopRecording();
        const features = this.analyzer.extractFeatures();
        const featureVector = this.analyzer.createFeatureVector();
        
        if (featureVector) {
            this.registrationData.push({
                sentence: this.registrationSentences[this.currentSentenceIndex],
                keystrokeData: currentData,
                features: features,
                featureVector: featureVector,
                typingStats: { ...this.typingStats }
            });
        }
        
        this.currentSentenceIndex++;
        
        if (this.currentSentenceIndex < this.registrationSentences.length) {
            this.startRegistrationSentence();
        } else {
            this.completeRegistration();
        }
    }

    // 등록 완료
    async completeRegistration() {
        try {
            this.showLoading('모델을 훈련하고 있습니다...');
            
            // 특징 벡터 추출
            const featureVectors = this.registrationData.map(data => data.featureVector);
            
            // 모델 훈련
            const trainingSuccess = await this.model.trainModel(this.currentUser, featureVectors, 50);
            
            if (!trainingSuccess) {
                throw new Error('모델 훈련에 실패했습니다.');
            }
            
            // 사용자 데이터 저장
            await this.saveUserData();
            
            this.hideLoading();
            this.showSuccess('사용자 등록이 완료되었습니다!', {
                username: this.currentUser,
                sentencesCompleted: this.registrationData.length,
                modelInfo: this.model.getModelInfo(this.currentUser)
            });
            
        } catch (error) {
            console.error('등록 완료 실패:', error);
            this.hideLoading();
            this.showError('등록 중 오류가 발생했습니다: ' + error.message);
        }
    }

    // 로그인 시작
    async startAuthentication() {
        const username = document.getElementById('login-username').value.trim();
        
        if (!username) {
            this.showError('아이디를 입력해주세요.');
            return;
        }

        // 사용자 존재 여부 확인
        const existingUser = await this.checkUserExists(username);
        if (!existingUser) {
            this.showError('등록되지 않은 사용자입니다.');
            return;
        }

        this.currentUser = username;
        this.currentMode = 'authentication';
        
        // 랜덤 문장 선택
        this.authenticationSentence = this.sentenceDB.getRandomSentence();
        
        // 로그인 섹션 숨기고 키스트로크 인증 섹션 표시
        this.hideSection('login-section');
        this.showSection('keystroke-authentication');
        
        // 인증 문장 시작
        this.startAuthenticationSentence();
    }

    // 인증 문장 시작
    startAuthenticationSentence() {
        const targetText = document.getElementById('auth-target-text');
        const inputText = document.getElementById('auth-input-text');
        
        targetText.textContent = this.authenticationSentence;
        inputText.value = '';
        inputText.disabled = false;
        inputText.focus();
        
        // 키스트로크 분석 시작
        this.analyzer.startRecording(this.authenticationSentence);
        this.typingStats.startTime = Date.now();
        
        // 인증 버튼 비활성화
        document.getElementById('authenticate').disabled = true;
    }

    // 인증 수행
    async performAuthentication() {
        try {
            this.showLoading('인증을 확인하고 있습니다...');
            
            // 키스트로크 데이터 수집 종료
            const keystrokeData = this.analyzer.stopRecording();
            const features = this.analyzer.extractFeatures();
            const featureVector = this.analyzer.createFeatureVector();
            
            if (!featureVector) {
                throw new Error('키스트로크 데이터를 분석할 수 없습니다.');
            }
            
            // 모델을 사용한 인증
            const authResult = await this.model.authenticate(this.currentUser, featureVector);
            
            this.hideLoading();
            
            if (authResult.isAuthenticated) {
                this.showSuccess('인증 성공! Welcome!', {
                    username: this.currentUser,
                    confidence: authResult.confidence,
                    typingStats: { ...this.typingStats }
                });
            } else {
                this.showError('인증 실패! 다른 사람(임포스터)으로 의심됩니다.', {
                    username: this.currentUser,
                    confidence: authResult.confidence,
                    typingStats: { ...this.typingStats }
                });
            }
            
        } catch (error) {
            console.error('인증 실패:', error);
            this.hideLoading();
            this.showError('인증 중 오류가 발생했습니다: ' + error.message);
        }
    }

    // 타이핑 통계 업데이트 (등록 모드)
    updateTypingStats() {
        const inputText = document.getElementById('input-text');
        const targetText = document.getElementById('target-text');
        const accuracySpan = document.getElementById('accuracy');
        const speedSpan = document.getElementById('speed');
        
        const typed = inputText.value;
        const target = targetText.textContent;
        
        // 정확도 계산
        let correct = 0;
        const minLength = Math.min(typed.length, target.length);
        for (let i = 0; i < minLength; i++) {
            if (typed[i] === target[i]) correct++;
        }
        const accuracy = target.length > 0 ? (correct / target.length) * 100 : 0;
        
        // 속도 계산 (WPM)
        const elapsed = (Date.now() - this.typingStats.startTime) / 1000 / 60; // 분 단위
        const words = typed.split(' ').length;
        const speed = elapsed > 0 ? words / elapsed : 0;
        
        accuracySpan.textContent = accuracy.toFixed(1) + '%';
        speedSpan.textContent = speed.toFixed(1) + ' WPM';
        
        this.typingStats.accuracy = accuracy;
        this.typingStats.speed = speed;
        
        // 다음 문장 버튼 활성화 조건
        const nextButton = document.getElementById('next-sentence');
        nextButton.disabled = typed.length < target.length * 0.8; // 80% 이상 타이핑해야 활성화
    }

    // 타이핑 통계 업데이트 (인증 모드)
    updateAuthTypingStats() {
        const inputText = document.getElementById('auth-input-text');
        const targetText = document.getElementById('auth-target-text');
        const accuracySpan = document.getElementById('auth-accuracy');
        const speedSpan = document.getElementById('auth-speed');
        
        const typed = inputText.value;
        const target = targetText.textContent;
        
        // 정확도 계산
        let correct = 0;
        const minLength = Math.min(typed.length, target.length);
        for (let i = 0; i < minLength; i++) {
            if (typed[i] === target[i]) correct++;
        }
        const accuracy = target.length > 0 ? (correct / target.length) * 100 : 0;
        
        // 속도 계산 (WPM)
        const elapsed = (Date.now() - this.typingStats.startTime) / 1000 / 60; // 분 단위
        const words = typed.split(' ').length;
        const speed = elapsed > 0 ? words / elapsed : 0;
        
        accuracySpan.textContent = accuracy.toFixed(1) + '%';
        speedSpan.textContent = speed.toFixed(1) + ' WPM';
        
        this.typingStats.accuracy = accuracy;
        this.typingStats.speed = speed;
        
        // 인증 버튼 활성화 조건
        const authButton = document.getElementById('authenticate');
        authButton.disabled = typed.length < target.length * 0.8; // 80% 이상 타이핑해야 활성화
    }

    // 진행률 업데이트
    updateProgress() {
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        const currentSentence = document.getElementById('current-sentence');
        
        const progress = (this.currentSentenceIndex / this.registrationSentences.length) * 100;
        progressFill.style.width = progress + '%';
        progressText.textContent = `${this.currentSentenceIndex}/${this.registrationSentences.length} 문장 완료`;
        currentSentence.textContent = `문장 ${this.currentSentenceIndex + 1} / ${this.registrationSentences.length}`;
    }

    // 섹션 표시/숨기기
    showSection(sectionId) {
        document.getElementById(sectionId).classList.remove('hidden');
    }

    hideSection(sectionId) {
        document.getElementById(sectionId).classList.add('hidden');
    }

    // 로딩 표시/숨기기
    showLoading(message) {
        // 간단한 로딩 표시
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading';
        loadingDiv.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000;">
                <div style="background: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <div style="margin-bottom: 10px;">⏳</div>
                    <div>${message}</div>
                </div>
            </div>
        `;
        document.body.appendChild(loadingDiv);
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.remove();
        }
    }

    // 성공 메시지 표시
    showSuccess(title, details = {}) {
        this.showResult('success', title, details);
    }

    // 오류 메시지 표시
    showError(title, details = {}) {
        this.showResult('error', title, details);
    }

    // 결과 표시
    showResult(type, title, details) {
        const resultSection = document.getElementById('result-section');
        const resultTitle = document.getElementById('result-title');
        const resultMessage = document.getElementById('result-message');
        const resultDetails = document.getElementById('result-details');
        
        // 모든 섹션 숨기기
        document.querySelectorAll('.auth-section').forEach(section => {
            section.classList.add('hidden');
        });
        
        // 결과 섹션 표시
        resultSection.classList.remove('hidden');
        resultSection.className = `auth-section ${type}`;
        
        resultTitle.textContent = title;
        resultMessage.textContent = type === 'success' ? 
            '키스트로크 생체인식이 성공적으로 완료되었습니다.' : 
            '키스트로크 생체인식에 실패했습니다.';
        
        // 상세 정보 표시
        if (Object.keys(details).length > 0) {
            resultDetails.innerHTML = '<h3>상세 정보</h3><ul>';
            for (const [key, value] of Object.entries(details)) {
                if (typeof value === 'object') {
                    resultDetails.innerHTML += `<li><strong>${key}:</strong> <pre>${JSON.stringify(value, null, 2)}</pre></li>`;
                } else {
                    resultDetails.innerHTML += `<li><strong>${key}:</strong> ${value}</li>`;
                }
            }
            resultDetails.innerHTML += '</ul>';
        } else {
            resultDetails.innerHTML = '';
        }
    }

    // 사용자 존재 여부 확인
    async checkUserExists(username) {
        try {
            const response = await fetch(`/api/users/${username}`);
            return response.ok;
        } catch (error) {
            console.error('사용자 확인 실패:', error);
            return false;
        }
    }

    // 사용자 데이터 저장
    async saveUserData() {
        try {
            const userData = {
                username: this.currentUser,
                registrationData: this.registrationData,
                createdAt: new Date().toISOString()
            };
            
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                throw new Error('사용자 데이터 저장에 실패했습니다.');
            }
            
            return true;
        } catch (error) {
            console.error('사용자 데이터 저장 실패:', error);
            return false;
        }
    }

    // 앱 초기화
    resetApp() {
        this.currentUser = null;
        this.currentMode = 'idle';
        this.registrationData = [];
        this.currentSentenceIndex = 0;
        this.registrationSentences = [];
        this.authenticationSentence = '';
        
        // 모든 섹션 숨기기
        document.querySelectorAll('.auth-section').forEach(section => {
            section.classList.add('hidden');
        });
        
        // 기본 섹션들 표시
        this.showSection('registration-section');
        this.showSection('login-section');
        
        // 폼 초기화
        document.getElementById('registration-form').reset();
        document.getElementById('login-form').reset();
        
        console.log('앱이 초기화되었습니다.');
    }
}

// 앱 시작
document.addEventListener('DOMContentLoaded', () => {
    new KeystrokeBiometricsApp();
}); 