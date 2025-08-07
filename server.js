const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static('public'));

// 데이터베이스 초기화
const db = new sqlite3.Database('./keystroke_biometrics.db');

// 데이터베이스 테이블 생성
db.serialize(() => {
    // 사용자 테이블
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 키스트로크 데이터 테이블
    db.run(`CREATE TABLE IF NOT EXISTS keystroke_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        sentence TEXT NOT NULL,
        keystroke_data TEXT NOT NULL,
        features TEXT NOT NULL,
        feature_vector TEXT NOT NULL,
        typing_stats TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // 모델 정보 테이블
    db.run(`CREATE TABLE IF NOT EXISTS model_info (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        model_path TEXT NOT NULL,
        training_epochs INTEGER NOT NULL,
        final_accuracy REAL NOT NULL,
        final_loss REAL NOT NULL,
        final_val_accuracy REAL NOT NULL,
        final_val_loss REAL NOT NULL,
        training_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // 인증 로그 테이블
    db.run(`CREATE TABLE IF NOT EXISTS auth_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        auth_type TEXT NOT NULL,
        success BOOLEAN NOT NULL,
        confidence REAL NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // user0 가상 데이터 생성 (시스템 시작 시)
    generateVirtualDataForUser0();
});

// 가상 데이터 생성 함수들

// 문장 데이터베이스 (한국어)
const sentences = [
    "오늘 날씨가 정말 좋네요.",
    "커피 한 잔 마시러 갈까요?",
    "새로운 영화가 개봉했어요.",
    "주말에 친구들과 만나요.",
    "책을 읽는 것이 좋아요.",
    "음악을 들으며 휴식을 취해요.",
    "운동을 하면 건강해져요.",
    "요리를 배우고 싶어요.",
    "여행을 가는 것이 즐거워요.",
    "학습은 평생의 과업이에요.",
    "인공지능 기술이 우리 삶을 변화시키고 있어요.",
    "건강한 식습관이 몸에 좋은 영향을 미쳐요.",
    "독서는 지식을 넓히는 좋은 방법이에요.",
    "친구와의 대화가 마음을 편안하게 해줘요.",
    "자연 속에서 힐링을 찾을 수 있어요.",
    "새로운 언어를 배우는 것이 재미있어요.",
    "음악은 감정을 표현하는 예술이에요.",
    "가족과 함께하는 시간이 가장 소중해요.",
    "사진 촬영으로 아름다운 순간을 담아요.",
    "정원 가꾸기가 마음을 평화롭게 해줘요.",
    "기술의 발전으로 우리의 일상생활이 더욱 편리해지고 있어요.",
    "건강한 생활습관을 유지하는 것이 장수하는 비결이에요.",
    "지속적인 학습과 자기계발이 성공의 열쇠가 될 수 있어요.",
    "자연과 조화를 이루며 살아가는 것이 지속가능한 삶이에요.",
    "창의적인 사고와 혁신적인 아이디어가 미래를 만들어가요.",
    "진정한 행복은 작은 것들에서 찾을 수 있다고 생각해요.",
    "다양한 문화를 이해하고 존중하는 것이 중요해요.",
    "과학 기술의 발전이 인류의 삶을 향상시키고 있어요.",
    "예술 작품을 감상하는 것이 영혼을 풍요롭게 해줘요.",
    "환경 보호를 위한 작은 실천이 큰 변화를 만들어요.",
    "머신러닝 알고리즘이 대용량 데이터에서 패턴을 찾아내요.",
    "인공지능이 우리가 기술과 상호작용하는 방식을 변화시켜요.",
    "사이버 보안이 디지털 정보를 보호하는 데 필수적이에요.",
    "클라우드 컴퓨팅이 현대 애플리케이션에 확장 가능한 솔루션을 제공해요.",
    "데이터 과학이 통계, 프로그래밍, 전문 지식을 결합해요.",
    "사물인터넷이 전 세계의 기기들을 연결하고 있어요.",
    "블록체인 기술이 안전하고 투명한 거래를 보장해요.",
    "가상현실이 몰입감 있는 디지털 경험을 만들어요.",
    "양자 컴퓨팅이 전례 없는 계산 능력을 약속해요.",
    "로봇 자동화가 제조 공정의 효율성을 향상시켜요.",
    "여가 시간에 책을 읽으며 지식을 넓히는 것이 좋아요.",
    "집에서 건강한 식사를 요리하면 균형 잡힌 식단을 유지할 수 있어요.",
    "규칙적인 운동이 신체적, 정신적 건강에 중요해요.",
    "새로운 곳을 여행하며 삶에 대한 관점을 넓혀요.",
    "새로운 언어를 배우면 다양한 문화의 문이 열려요.",
    "음악이 감정과 기억을 불러일으키는 힘을 가지고 있어요.",
    "가족과 친구들과 함께하는 시간이 오래 지속되는 추억을 만들어요.",
    "자연이 바쁜 도시 생활에서 평화로운 탈출구를 제공해요.",
    "사진 촬영이 말로는 설명할 수 없는 순간들을 담아내요.",
    "정원 가꾸기가 인내심과 삶의 순환을 가르쳐줘요.",
    "효과적인 의사소통이 성공적인 비즈니스 관계에 중요해요.",
    "혁신이 시장에서 성장과 경쟁 우위를 주도해요.",
    "고객 만족이 모든 비즈니스의 주요 목표가 되어야 해요.",
    "전략적 계획이 조직이 장기 목표를 달성하는 데 도움을 줘요.",
    "팀 협업이 직장에서 생산성과 창의성을 향상시켜요.",
    "재무 관리가 지속 가능한 비즈니스 운영을 보장해요.",
    "마케팅 전략이 변화하는 소비자 선호도에 적응해야 해요.",
    "품질 관리 프로세스가 제품 표준과 고객 신뢰를 유지해요.",
    "리더십 기술이 팀을 효과적으로 관리하는 데 필수적이에요.",
    "지속적인 학습이 전문가들이 분야에서 경쟁력을 유지하게 해요."
];

// 랜덤 문장 선택
function getRandomSentence() {
    return sentences[Math.floor(Math.random() * sentences.length)];
}

// 가상 키스트로크 이벤트 생성 (한국어에 맞게 수정)
function generateKeystrokeEvents(sentence) {
    const events = [];
    let currentTime = Date.now();
    let currentIndex = 0;
    
    for (let i = 0; i < sentence.length; i++) {
        const char = sentence[i];
        
        // 키다운 이벤트
        const keyDownTime = currentTime + Math.floor(Math.random() * 150) + 50;
        events.push({
            type: 'keydown',
            key: char,
            timestamp: keyDownTime,
            index: currentIndex++
        });
        
        // 키업 이벤트 (한국어 문자에 맞는 홀드 타임)
        const holdTime = getKoreanHoldTime(char);
        const keyUpTime = keyDownTime + holdTime;
        events.push({
            type: 'keyup',
            key: char,
            timestamp: keyUpTime,
            index: currentIndex++
        });
        
        currentTime = keyUpTime + Math.floor(Math.random() * 120) + 30;
    }
    
    return events;
}

// 한국어 문자별 홀드 타임 계산
function getKoreanHoldTime(char) {
    const baseHoldTime = {
        // 한글 자음
        'ㄱ': 90, 'ㄴ': 85, 'ㄷ': 90, 'ㄹ': 95, 'ㅁ': 100,
        'ㅂ': 95, 'ㅅ': 85, 'ㅇ': 80, 'ㅈ': 90, 'ㅊ': 95,
        'ㅋ': 100, 'ㅌ': 95, 'ㅍ': 100, 'ㅎ': 90,
        // 한글 모음
        'ㅏ': 80, 'ㅑ': 85, 'ㅓ': 80, 'ㅕ': 85, 'ㅗ': 80,
        'ㅛ': 85, 'ㅜ': 80, 'ㅠ': 85, 'ㅡ': 80, 'ㅣ': 80,
        // 영문 소문자
        'a': 80, 'b': 120, 'c': 100, 'd': 90, 'e': 70,
        'f': 85, 'g': 95, 'h': 80, 'i': 75, 'j': 110,
        'k': 105, 'l': 85, 'm': 130, 'n': 85, 'o': 80,
        'p': 115, 'q': 125, 'r': 85, 's': 90, 't': 80,
        'u': 85, 'v': 120, 'w': 125, 'x': 115, 'y': 110, 'z': 120,
        // 특수문자
        ' ': 60, '.': 150, ',': 140, '!': 160, '?': 155,
        'ㅇ': 80, 'ㅈ': 90, 'ㅉ': 95, 'ㅊ': 95, 'ㅋ': 100,
        'ㅌ': 95, 'ㅍ': 100, 'ㅎ': 90, 'ㄲ': 100, 'ㄸ': 105,
        'ㅃ': 105, 'ㅆ': 90, 'ㅉ': 95
    };
    
    const baseTime = baseHoldTime[char] || 100;
    const variation = Math.floor(Math.random() * 40) - 20; // ±20ms 변동
    return Math.max(50, baseTime + variation);
}

// 가상 특징 벡터 생성 (한국어에 맞게 조정)
function generateFeatureVector() {
    const features = [];
    features.push(0.85 + Math.random() * 0.1); // 정확도
    features.push(25 + Math.random() * 15); // 타이핑 속도 (한국어는 조금 느림)
    features.push(8 + Math.floor(Math.random() * 15)); // 다이그래프 수 (한국어는 더 많음)
    features.push(5 + Math.floor(Math.random() * 12)); // 트라이그래프 수 (한국어는 더 많음)
    features.push(12 + Math.floor(Math.random() * 18)); // 홀드 타임 수 (한국어는 더 많음)
    features.push(Math.random() * 0.08); // 오타율 (한국어는 조금 낮음)
    features.push(60 + Math.floor(Math.random() * 120)); // 총 이벤트 수 (한국어는 더 많음)
    features.push(15 + Math.floor(Math.random() * 25)); // 문장 길이 (한국어는 조금 짧음)
    features.push(Math.random() * 100); // 랜덤 특징 1
    features.push(Math.random() * 100); // 랜덤 특징 2
    
    return features;
}

// user0를 위한 가상 데이터 생성
async function generateVirtualDataForUser0() {
    try {
        // user0 존재 여부 확인
        const existingUser = await getUserByUsername('user0');
        if (existingUser) {
            console.log('user0가 이미 존재합니다. 가상 데이터 생성을 건너뜁니다.');
            return;
        }

        // user0 생성
        const userId = await createUser('user0');
        if (!userId) {
            console.error('user0 생성 실패');
            return;
        }

        console.log('user0 가상 데이터 생성 시작...');

        // 250개의 가상 데이터 생성
        for (let i = 0; i < 250; i++) {
            const sentence = getRandomSentence();
            const keystrokeEvents = generateKeystrokeEvents(sentence);
            const featureVector = generateFeatureVector();
            
            const virtualData = {
                sentence: sentence,
                keystrokeData: keystrokeEvents,
                features: {
                    accuracy: featureVector[0],
                    typingSpeed: featureVector[1],
                    digraphs: {},
                    trigraphs: {},
                    holdTimes: {},
                    errorPattern: { correctionCount: 0, correctionRate: featureVector[5], hasCorrections: false },
                    totalEvents: featureVector[6],
                    sentenceLength: featureVector[7]
                },
                featureVector: featureVector,
                typingStats: {
                    accuracy: featureVector[0],
                    speed: featureVector[1],
                    errors: Math.floor(featureVector[5] * 10),
                    startTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                    endTime: new Date().toISOString()
                }
            };

            await saveKeystrokeData(userId, virtualData);
        }

        console.log('user0 가상 데이터 생성 완료: 250개');
    } catch (error) {
        console.error('user0 가상 데이터 생성 실패:', error);
    }
}

// API 라우트

// 사용자 등록
app.post('/api/users', async (req, res) => {
    try {
        const { username, registrationData } = req.body;

        if (!username || !registrationData) {
            return res.status(400).json({ error: '필수 데이터가 누락되었습니다.' });
        }

        // 사용자 존재 여부 확인
        const existingUser = await getUserByUsername(username);
        if (existingUser) {
            return res.status(409).json({ error: '이미 등록된 사용자입니다.' });
        }

        // 사용자 생성
        const userId = await createUser(username);
        if (!userId) {
            return res.status(500).json({ error: '사용자 생성에 실패했습니다.' });
        }

        // 키스트로크 데이터 저장
        for (const data of registrationData) {
            await saveKeystrokeData(userId, data);
        }

        res.status(201).json({ 
            message: '사용자가 성공적으로 등록되었습니다.',
            userId: userId,
            username: username
        });

    } catch (error) {
        console.error('사용자 등록 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 사용자 존재 여부 확인
app.get('/api/users/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const user = await getUserByUsername(username);
        
        if (user) {
            res.json({ exists: true, user: user });
        } else {
            res.status(404).json({ exists: false });
        }
    } catch (error) {
        console.error('사용자 확인 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 사용자 키스트로크 데이터 조회
app.get('/api/users/:username/keystroke-data', async (req, res) => {
    try {
        const { username } = req.params;
        const user = await getUserByUsername(username);
        
        if (!user) {
            return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
        }

        const keystrokeData = await getKeystrokeDataByUserId(user.id);
        res.json({ keystrokeData: keystrokeData });

    } catch (error) {
        console.error('키스트로크 데이터 조회 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 인증 로그 저장
app.post('/api/auth-logs', async (req, res) => {
    try {
        const { username, authType, success, confidence, ipAddress, userAgent } = req.body;
        
        const user = await getUserByUsername(username);
        if (!user) {
            return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
        }

        await saveAuthLog(user.id, authType, success, confidence, ipAddress, userAgent);
        
        res.json({ message: '인증 로그가 저장되었습니다.' });

    } catch (error) {
        console.error('인증 로그 저장 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 통계 정보 조회
app.get('/api/stats', async (req, res) => {
    try {
        const stats = await getSystemStats();
        res.json(stats);
    } catch (error) {
        console.error('통계 조회 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 사용자 목록 조회
app.get('/api/users', async (req, res) => {
    try {
        const users = await getAllUsers();
        res.json({ users: users });
    } catch (error) {
        console.error('사용자 목록 조회 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 사용자 삭제
app.delete('/api/users/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const user = await getUserByUsername(username);
        
        if (!user) {
            return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
        }

        await deleteUser(user.id);
        res.json({ message: '사용자가 삭제되었습니다.' });

    } catch (error) {
        console.error('사용자 삭제 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// 데이터베이스 헬퍼 함수들

function getUserByUsername(username) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function createUser(username) {
    return new Promise((resolve, reject) => {
        db.run('INSERT INTO users (username) VALUES (?)', [username], function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
        });
    });
}

function saveKeystrokeData(userId, data) {
    return new Promise((resolve, reject) => {
        const { sentence, keystrokeData, features, featureVector, typingStats } = data;
        
        db.run(
            'INSERT INTO keystroke_data (user_id, sentence, keystroke_data, features, feature_vector, typing_stats) VALUES (?, ?, ?, ?, ?, ?)',
            [
                userId,
                sentence,
                JSON.stringify(keystrokeData),
                JSON.stringify(features),
                JSON.stringify(featureVector),
                JSON.stringify(typingStats)
            ],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function getKeystrokeDataByUserId(userId) {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM keystroke_data WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
            if (err) reject(err);
            else {
                const data = rows.map(row => ({
                    ...row,
                    keystroke_data: JSON.parse(row.keystroke_data),
                    features: JSON.parse(row.features),
                    feature_vector: JSON.parse(row.feature_vector),
                    typing_stats: JSON.parse(row.typing_stats)
                }));
                resolve(data);
            }
        });
    });
}

function saveAuthLog(userId, authType, success, confidence, ipAddress, userAgent) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO auth_logs (user_id, auth_type, success, confidence, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, authType, success, confidence, ipAddress, userAgent],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function getSystemStats() {
    return new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as total_users FROM users', (err, userCount) => {
            if (err) reject(err);
            else {
                db.get('SELECT COUNT(*) as total_auth_attempts FROM auth_logs', (err, authCount) => {
                    if (err) reject(err);
                    else {
                        db.get('SELECT COUNT(*) as total_keystroke_records FROM keystroke_data', (err, keystrokeCount) => {
                            if (err) reject(err);
                            else {
                                resolve({
                                    totalUsers: userCount.total_users,
                                    totalAuthAttempts: authCount.total_auth_attempts,
                                    totalKeystrokeRecords: keystrokeCount.total_keystroke_records
                                });
                            }
                        });
                    }
                });
            }
        });
    });
}

function getAllUsers() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM users ORDER BY created_at DESC', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function deleteUser(userId) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
            if (err) reject(err);
            else {
                // 관련 데이터도 삭제
                db.run('DELETE FROM keystroke_data WHERE user_id = ?', [userId]);
                db.run('DELETE FROM model_info WHERE user_id = ?', [userId]);
                db.run('DELETE FROM auth_logs WHERE user_id = ?', [userId]);
                resolve(this.changes);
            }
        });
    });
}

// 정적 파일 서빙
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 에러 핸들링 미들웨어
app.use((err, req, res, next) => {
    console.error('서버 오류:', err);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
});

// 404 핸들러
app.use((req, res) => {
    res.status(404).json({ error: '요청한 리소스를 찾을 수 없습니다.' });
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`키스트로크 생체인식 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`http://localhost:${PORT}`);
});

// 프로세스 종료 시 데이터베이스 연결 종료
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('데이터베이스 연결 종료 오류:', err);
        } else {
            console.log('데이터베이스 연결이 종료되었습니다.');
        }
        process.exit(0);
    });
}); 