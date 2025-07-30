import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Progress } from '../ui/progress';
import { submitTypingTest } from '../../service/typingTestApi';
import { useAuth } from '../../context/AuthContext';
import { Award, Clock, Play, RotateCcw, Target, Trophy, User, Zap } from 'lucide-react';

const sentences = [
    "The quick brown fox jumps over the lazy dog.",
    "Programming is the art of telling another human what one wants the computer to do.",
    "To be or not to be, that is the question.",
    "The only way to learn a new programming language is by writing programs in it.",
    "Clean code always looks like it was written by someone who cares.",
    "The best error message is the one that never shows up.",
    "First, solve the problem. Then, write the code.",
    "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
    "The most disastrous thing that you can ever learn is your first programming language.",
    "The most important property of a program is whether it accomplishes the intention of its user."
];

const TypingTest = ({ onTestComplete }) => {
    const { user, token } = useAuth();
    const [testStarted, setTestStarted] = useState(false);
    const [testEnded, setTestEnded] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [text, setText] = useState('');
    const [userInput, setUserInput] = useState('');
    const [stats, setStats] = useState(null);
    const [testDuration, setTestDuration] = useState(60);
    const inputRef = useRef(null);

    const generateRandomText = () => {
        const randomIndex = Math.floor(Math.random() * sentences.length);
        return sentences[randomIndex];
    };

    const startTest = () => {
        setText(generateRandomText());
        setUserInput('');
        setTestStarted(true);
        setTestEnded(false);
        setTimeLeft(testDuration);
        setStats(null);
        setTimeout(() => inputRef.current?.focus(), 0);
    };

    const endTest = () => {
        setTestStarted(false);
        setTestEnded(true);
        calculateStats();
        onTestComplete();
    };

    const calculateStats = () => {
        const typedChars = userInput.length;
        let correctChars = 0;

        for (let i = 0; i < typedChars; i++) {
            if (userInput[i] === text[i]) {
                correctChars++;
            }
        }

        const incorrectChars = typedChars - correctChars;
        const accuracy = typedChars > 0 ? Math.round((correctChars / typedChars) * 100) : 0;
        const wpm = Math.round((correctChars / 5) / (testDuration / 60));

        const newStats = {
            wpm,
            accuracy,
            charactersTyped: typedChars,
            correctCharacters: correctChars,
            incorrectCharacters: incorrectChars,
            testDuration
        };

        setStats(newStats);

        if (user) {
            submitTypingTest(newStats, token)
                .catch(err => console.error('Error submitting test results:', err));
        }
    };

    useEffect(() => {
        let timer;
        if (testStarted && timeLeft > 0) {
            timer = setTimeout(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
        } else if (testStarted && timeLeft === 0) {
            endTest();
        }
        return () => clearTimeout(timer);
    }, [testStarted, timeLeft]);

    const handleInputChange = (e) => {
        if (!testStarted) return;
        setUserInput(e.target.value);
    };

    const handleDurationChange = (e) => {
        setTestDuration(Number(e.target.value));
    };

    const progressPercentage = (timeLeft / testDuration) * 100;

    return (
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-3xl p-8 shadow-2xl border border-white/20 backdrop-blur-sm">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Typing Speed Test
                </h1>
                <p className="text-slate-600">Test your typing speed and accuracy</p>
            </div>

            {!testStarted && !testEnded && (
                <div className="space-y-8 max-w-md mx-auto">
                    <div className="space-y-3">
                        <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Test Duration
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                min="10"
                                max="180"
                                value={testDuration}
                                onChange={handleDurationChange}
                                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none transition-colors bg-white/70 backdrop-blur-sm text-center font-semibold"
                            />
                            <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 text-sm">
                                seconds
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={startTest}
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                    >
                        <Play className="w-5 h-5" />
                        Start Test
                    </button>
                </div>
            )}

            {testStarted && (
                <div className="space-y-8">
                    <div className="relative">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Time Remaining
                            </span>
                            <span className="text-2xl font-bold text-slate-900">{timeLeft}s</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-1000 ${progressPercentage > 50 ? 'bg-gradient-to-r from-green-400 to-blue-500' :
                                    progressPercentage > 25 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                                        'bg-gradient-to-r from-red-400 to-pink-500'
                                    }`}
                                style={{ width: `${progressPercentage}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-white/80 backdrop-blur-sm border-2 border-slate-200 rounded-2xl p-6 shadow-inner">
                        <p className="text-xl leading-relaxed font-mono">
                            {text.split('').map((char, index) => {
                                let className = 'text-slate-800';
                                if (index < userInput.length) {
                                    className = userInput[index] === char
                                        ? 'text-green-600 bg-green-100 rounded px-0.5'
                                        : 'text-red-600 bg-red-100 rounded px-0.5 line-through';
                                } else if (index === userInput.length) {
                                    className = 'bg-blue-500 text-white rounded px-0.5 animate-pulse';
                                }
                                return (
                                    <span key={index} className={className}>
                                        {char}
                                    </span>
                                );
                            })}
                        </p>
                    </div>

                    <input
                        ref={inputRef}
                        value={userInput}
                        onChange={handleInputChange}
                        placeholder="Start typing here..."
                        className="w-full px-6 py-4 text-lg rounded-xl border-2 border-slate-300 focus:border-blue-500 focus:outline-none transition-colors bg-white/70 backdrop-blur-sm font-mono"
                        disabled={!testStarted || testEnded}
                        onPaste={(e) => e.preventDefault()}
                        onCopy={(e) => e.preventDefault()}
                        onCut={(e) => e.preventDefault()}
                    />

                    <button
                        onClick={endTest}
                        className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                    >
                        End Test Early
                    </button>
                </div>
            )}

            {testEnded && stats && (
                <div className="space-y-8">
                    <div className="text-center">
                        <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
                        <h2 className="text-3xl font-bold text-slate-800 mb-2">Test Complete!</h2>
                        <p className="text-slate-600">Here are your results</p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <StatCard
                            icon={<Zap className="w-6 h-6" />}
                            title="Words Per Minute"
                            value={stats.wpm}
                            color="from-blue-500 to-cyan-500"
                        />
                        <StatCard
                            icon={<Target className="w-6 h-6" />}
                            title="Accuracy"
                            value={`${stats.accuracy}%`}
                            color="from-green-500 to-emerald-500"
                        />
                        <StatCard
                            icon={<User className="w-6 h-6" />}
                            title="Characters Typed"
                            value={stats.charactersTyped}
                            color="from-purple-500 to-pink-500"
                        />
                        <StatCard
                            icon={<Award className="w-6 h-6" />}
                            title="Correct Characters"
                            value={stats.correctCharacters}
                            color="from-orange-500 to-red-500"
                        />
                    </div>

                    <button
                        onClick={startTest}
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                    >
                        <RotateCcw className="w-5 h-5" />
                        Try Again
                    </button>
                </div>
            )}
        </div>
    );
};

const StatCard = ({ icon, title, value, color }) => (
    <div className={`bg-gradient-to-br ${color} p-6 rounded-2xl text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200`}>
        <div className="flex items-center gap-3 mb-2">
            {icon}
            <p className="text-sm font-medium opacity-90">{title}</p>
        </div>
        <p className="text-3xl font-bold">{value}</p>
    </div>
);

export default TypingTest;