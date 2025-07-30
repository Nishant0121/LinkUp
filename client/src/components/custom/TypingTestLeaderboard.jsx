import { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { useAuth } from '../../context/AuthContext';
import { getLeaderboard } from '../../service/typingTestApi';
import { Award, Trophy } from 'lucide-react';

const TypingTestLeaderboard = ({ refresh }) => {
    const { user } = useAuth();
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            try {
                const response = await getLeaderboard();
                setLeaderboard(response.data.data);
            } catch (error) {
                console.error('Error fetching leaderboard:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [refresh]);

    console.log(user._id);
    console.log(leaderboard);
    const getRankIcon = (index) => {
        if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
        if (index === 1) return <Award className="w-5 h-5 text-gray-400" />;
        if (index === 2) return <Award className="w-5 h-5 text-amber-600" />;
        return <span className="text-sm font-bold text-slate-600">{index + 1}</span>;
    };

    return (
        <div className="bg-gradient-to-br from-slate-50 to-purple-50 rounded-3xl p-8 shadow-2xl border border-white/20 backdrop-blur-sm">
            <div className="text-center mb-8">
                <Trophy className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                    Leaderboard
                </h1>
                <p className="text-slate-600">Top performers in typing speed</p>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-16 bg-white/50 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <div className="min-w-[900px] space-y-2">
                        {leaderboard.map((entry, index) => (
                            <div
                                key={entry._id}
                                className={`flex items-center p-4 rounded-xl w-full shadow-md transition-all duration-200 hover:shadow-lg hover:scale-102 ${user._id === entry._id
                                    ? 'bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-300'
                                    : 'bg-white/80 backdrop-blur-sm border border-slate-200'
                                    }`}
                            >
                                {/* Rank */}
                                <div className="w-12 flex-shrink-0 text-lg flex items-center justify-center h-12 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 mr-4">
                                    {getRankIcon(index)}
                                </div>

                                {/* Avatar + Username */}
                                <div className="flex items-center gap-3 min-w-[180px] flex-shrink-0">
                                    <div className="w-10 h-10 rounded-full border border-slate-300 flex items-center justify-center">
                                        <span className="text-lg font-bold">
                                            {entry.user.username.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className={`font-bold text-lg ${user._id === entry._id ? 'text-blue-800' : 'text-slate-800'}`}>
                                            {entry.user.username}
                                            {user._id === entry._id && (
                                                <span className="ml-2 text-sm bg-blue-500 text-white px-2 py-1 rounded-full">You</span>
                                            )}
                                        </h3>
                                        <p className="text-xs text-slate-500">{entry.user.email}</p>
                                    </div>
                                </div>

                                {/* Stats Section */}
                                <div className="flex gap-6 text-sm ml-auto flex-wrap sm:flex-nowrap">
                                    <div className="text-center min-w-[80px]">
                                        <p className="text-slate-500 font-medium">Best Score</p>
                                        <p className="font-bold text-lg text-slate-800">{entry.maxScore}</p>
                                    </div>
                                    <div className="text-center min-w-[80px]">
                                        <p className="text-slate-500 font-medium">Avg WPM</p>
                                        <p className="font-bold text-lg text-slate-800">{Math.round(entry.avgWpm)}</p>
                                    </div>
                                    <div className="text-center min-w-[80px]">
                                        <p className="text-slate-500 font-medium">Accuracy</p>
                                        <p className="font-bold text-lg text-slate-800">{Math.round(entry.avgAccuracy)}%</p>
                                    </div>
                                    <div className="text-center min-w-[80px]">
                                        <p className="text-slate-500 font-medium">Tests Taken</p>
                                        <p className="font-bold text-lg text-slate-800">{entry.testsTaken || 0}</p>
                                    </div>
                                    <div className="text-center min-w-[80px]">
                                        <p className="text-slate-500 font-medium">Games Played</p>
                                        <p className="font-bold text-lg text-slate-800">{entry.user.stats?.gamesPlayed || 0}</p>
                                    </div>

                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            )}

            {leaderboard.length === 0 && !loading && (
                <div className="text-center py-12">
                    <Trophy className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-500 text-lg">No results yet. Be the first to take the test!</p>
                </div>
            )}
        </div>
    );
};

export default TypingTestLeaderboard;