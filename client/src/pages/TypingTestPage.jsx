import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import TypingTest from '../components/custom/TypingTestGame';
import TypingTestLeaderboard from '../components/custom/TypingTestLeaderboard';
import { Trophy, Zap } from 'lucide-react';
const TypingTestPage = () => {
    const [activeTab, setActiveTab] = useState('test');
    const [refreshLeaderboard, setRefreshLeaderboard] = useState(false);

    const handleTestComplete = () => {
        setRefreshLeaderboard(prev => !prev);
    };

    return (
        <div className="min-h-screen bg-transparent p-4">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <div className="flex justify-center mb-6">
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-white/20">
                            <div className="flex">
                                <button
                                    onClick={() => setActiveTab('test')}
                                    className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${activeTab === 'test'
                                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                                        : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                                        }`}
                                >
                                    <Zap className="w-4 h-4" />
                                    Typing Test
                                </button>
                                <button
                                    onClick={() => setActiveTab('leaderboard')}
                                    className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${activeTab === 'leaderboard'
                                        ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                                        : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                                        }`}
                                >
                                    <Trophy className="w-4 h-4" />
                                    Leaderboard
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="transition-all duration-500">
                    {activeTab === 'test' && (
                        <TypingTest onTestComplete={handleTestComplete} />
                    )}
                    {activeTab === 'leaderboard' && (
                        <TypingTestLeaderboard refresh={refreshLeaderboard} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default TypingTestPage;