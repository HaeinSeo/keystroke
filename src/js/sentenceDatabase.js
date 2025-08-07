class SentenceDatabase {
    constructor() {
        this.sentences = [
            // 짧은 문장들 (10-20 단어)
            "The quick brown fox jumps over the lazy dog.",
            "All work and no play makes Jack a dull boy.",
            "A journey of a thousand miles begins with a single step.",
            "Actions speak louder than words.",
            "Beauty is in the eye of the beholder.",
            "Better late than never.",
            "Don't judge a book by its cover.",
            "Every cloud has a silver lining.",
            "Fortune favors the bold.",
            "Good things come to those who wait.",
            
            // 중간 길이 문장들 (20-30 단어)
            "The early bird catches the worm, but the second mouse gets the cheese.",
            "Life is what happens when you're busy making other plans.",
            "The only way to do great work is to love what you do.",
            "Success is not final, failure is not fatal: it is the courage to continue that counts.",
            "In the middle of difficulty lies opportunity.",
            "The future belongs to those who believe in the beauty of their dreams.",
            "It does not matter how slowly you go as long as you do not stop.",
            "The best way to predict the future is to create it.",
            "What you get by achieving your goals is not as important as what you become.",
            "The only limit to our realization of tomorrow will be our doubts of today.",
            
            // 긴 문장들 (30-40 단어)
            "The greatest glory in living lies not in never falling, but in rising every time we fall.",
            "Your time is limited, so don't waste it living someone else's life.",
            "The way to get started is to quit talking and begin doing.",
            "If you look at what you have in life, you'll always have more.",
            "The more you praise and celebrate your life, the more there is in life to celebrate.",
            "Success usually comes to those who are too busy to be looking for it.",
            "The only person you are destined to become is the person you decide to be.",
            "Don't watch the clock; do what it does. Keep going.",
            "The future depends on what you do today.",
            "Believe you can and you're halfway there.",
            
            // 기술 관련 문장들
            "Machine learning algorithms can identify patterns in large datasets.",
            "Artificial intelligence is transforming the way we interact with technology.",
            "Cybersecurity is essential in protecting digital information.",
            "Cloud computing provides scalable solutions for modern applications.",
            "Data science combines statistics, programming, and domain expertise.",
            "The internet of things connects devices across the globe.",
            "Blockchain technology ensures secure and transparent transactions.",
            "Virtual reality creates immersive digital experiences.",
            "Quantum computing promises unprecedented computational power.",
            "Robotics automation improves efficiency in manufacturing processes.",
            
            // 일상 생활 문장들
            "I enjoy reading books in my spare time to expand my knowledge.",
            "Cooking healthy meals at home helps maintain a balanced diet.",
            "Regular exercise is important for both physical and mental health.",
            "Traveling to new places broadens your perspective on life.",
            "Learning a new language opens doors to different cultures.",
            "Music has the power to evoke emotions and memories.",
            "Spending time with family and friends creates lasting memories.",
            "Nature provides a peaceful escape from the busy city life.",
            "Photography captures moments that words cannot describe.",
            "Gardening teaches patience and the cycle of life.",
            
            // 비즈니스 관련 문장들
            "Effective communication is crucial for successful business relationships.",
            "Innovation drives growth and competitive advantage in the market.",
            "Customer satisfaction should be the primary goal of any business.",
            "Strategic planning helps organizations achieve their long-term objectives.",
            "Team collaboration enhances productivity and creativity in the workplace.",
            "Financial management ensures sustainable business operations.",
            "Marketing strategies must adapt to changing consumer preferences.",
            "Quality control processes maintain product standards and customer trust.",
            "Leadership skills are essential for managing teams effectively.",
            "Continuous learning keeps professionals competitive in their fields."
        ];
        
        this.usedSentences = new Set();
    }

    // 랜덤 문장 가져오기
    getRandomSentence() {
        const availableSentences = this.sentences.filter(sentence => 
            !this.usedSentences.has(sentence)
        );
        
        if (availableSentences.length === 0) {
            // 모든 문장을 사용했으면 초기화
            this.usedSentences.clear();
            return this.sentences[Math.floor(Math.random() * this.sentences.length)];
        }
        
        const randomSentence = availableSentences[Math.floor(Math.random() * availableSentences.length)];
        this.usedSentences.add(randomSentence);
        return randomSentence;
    }

    // 특정 개수의 랜덤 문장 가져오기
    getRandomSentences(count) {
        const selectedSentences = [];
        for (let i = 0; i < count; i++) {
            selectedSentences.push(this.getRandomSentence());
        }
        return selectedSentences;
    }

    // 문장 복잡도 분석
    analyzeSentenceComplexity(sentence) {
        const words = sentence.split(' ');
        const characters = sentence.replace(/\s/g, '').length;
        const syllables = this.countSyllables(sentence);
        
        return {
            wordCount: words.length,
            characterCount: characters,
            syllableCount: syllables,
            averageWordLength: characters / words.length,
            complexity: this.calculateComplexity(words.length, characters, syllables)
        };
    }

    // 음절 수 계산 (간단한 방법)
    countSyllables(text) {
        const words = text.toLowerCase().split(' ');
        let totalSyllables = 0;
        
        for (const word of words) {
            totalSyllables += this.countWordSyllables(word);
        }
        
        return totalSyllables;
    }

    // 단어별 음절 수 계산
    countWordSyllables(word) {
        word = word.toLowerCase();
        if (word.length <= 3) return 1;
        
        word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
        word = word.replace(/^y/, '');
        
        const syllables = word.match(/[aeiouy]{1,2}/g);
        return syllables ? syllables.length : 1;
    }

    // 문장 복잡도 점수 계산
    calculateComplexity(wordCount, characterCount, syllableCount) {
        const avgWordLength = characterCount / wordCount;
        const avgSyllablesPerWord = syllableCount / wordCount;
        
        // 복잡도 점수 (0-100, 높을수록 복잡)
        let complexity = 0;
        
        // 단어 수에 따른 복잡도
        if (wordCount > 25) complexity += 30;
        else if (wordCount > 15) complexity += 20;
        else if (wordCount > 10) complexity += 10;
        
        // 평균 단어 길이에 따른 복잡도
        if (avgWordLength > 6) complexity += 25;
        else if (avgWordLength > 5) complexity += 15;
        else if (avgWordLength > 4) complexity += 10;
        
        // 음절 수에 따른 복잡도
        if (avgSyllablesPerWord > 2) complexity += 25;
        else if (avgSyllablesPerWord > 1.5) complexity += 15;
        else if (avgSyllablesPerWord > 1.2) complexity += 10;
        
        return Math.min(complexity, 100);
    }

    // 복잡도별 문장 필터링
    getSentencesByComplexity(minComplexity, maxComplexity) {
        return this.sentences.filter(sentence => {
            const complexity = this.analyzeSentenceComplexity(sentence).complexity;
            return complexity >= minComplexity && complexity <= maxComplexity;
        });
    }

    // 특정 주제의 문장 가져오기
    getSentencesByTopic(topic) {
        const topicKeywords = {
            'technology': ['algorithm', 'artificial', 'cybersecurity', 'cloud', 'data', 'internet', 'blockchain', 'virtual', 'quantum', 'robotics'],
            'business': ['communication', 'innovation', 'customer', 'strategic', 'team', 'financial', 'marketing', 'quality', 'leadership', 'learning'],
            'lifestyle': ['reading', 'cooking', 'exercise', 'traveling', 'language', 'music', 'family', 'nature', 'photography', 'gardening'],
            'motivation': ['glory', 'time', 'started', 'praise', 'success', 'destined', 'clock', 'future', 'believe', 'courage']
        };
        
        const keywords = topicKeywords[topic.toLowerCase()] || [];
        if (keywords.length === 0) return this.sentences;
        
        return this.sentences.filter(sentence => 
            keywords.some(keyword => 
                sentence.toLowerCase().includes(keyword)
            )
        );
    }

    // 문장 통계 정보
    getStatistics() {
        const complexities = this.sentences.map(sentence => 
            this.analyzeSentenceComplexity(sentence).complexity
        );
        
        return {
            totalSentences: this.sentences.length,
            averageComplexity: complexities.reduce((a, b) => a + b, 0) / complexities.length,
            minComplexity: Math.min(...complexities),
            maxComplexity: Math.max(...complexities),
            complexityDistribution: {
                easy: complexities.filter(c => c < 30).length,
                medium: complexities.filter(c => c >= 30 && c < 60).length,
                hard: complexities.filter(c => c >= 60).length
            }
        };
    }

    // 사용된 문장 초기화
    resetUsedSentences() {
        this.usedSentences.clear();
    }

    // 새로운 문장 추가
    addSentence(sentence) {
        if (!this.sentences.includes(sentence)) {
            this.sentences.push(sentence);
            return true;
        }
        return false;
    }

    // 문장 제거
    removeSentence(sentence) {
        const index = this.sentences.indexOf(sentence);
        if (index > -1) {
            this.sentences.splice(index, 1);
            this.usedSentences.delete(sentence);
            return true;
        }
        return false;
    }
}

export default SentenceDatabase; 