import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { Send, Clock, LogOut, MessageCircle } from "lucide-react";
import { useEffect, useRef } from "react";

export const ChatScreen = ({
    onLeaveRoom,
    onSendMessage,
    messages,
    message,
    setMessage,
    timeLeft
}) => {
    const messagesEndRef = useRef(null);

    // Auto-scroll to the bottom on new messages
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    return (
        <Card className="w-full max-w-4xl mx-auto bg-white/10 backdrop-blur-lg border-0 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white/20 rounded-full">
                            <MessageCircle className="w-5 h-5 text-black" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-black">Anonymous Chat</h2>
                            <p className="text-black/80 text-sm">Connected with a stranger</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 bg-white/20 rounded-full px-3 py-1">
                            <Clock className="w-4 h-4 text-black" />
                            <span className="text-black font-mono text-sm">{timeLeft}</span>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onLeaveRoom}
                            className="text-black hover:bg-white/20 border border-white/30"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Leave
                        </Button>
                    </div>
                </div>
            </div>

            {/* Chat Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-transparent to-black/10">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-black/50 space-y-2">
                        <MessageCircle className="w-12 h-12" />
                        <p>Start the conversation...</p>
                        <p className="text-xs">Say hello to your anonymous friend!</p>
                    </div>
                ) : (
                    <>
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.sender === 'You' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'You'
                                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-black'
                                    : 'bg-white/20 text-black'
                                    }`}>
                                    <div className="flex items-start space-x-2">
                                        <div className="flex-1">
                                            <p className="text-sm font-medium mb-1">
                                                {msg.sender === 'You' ? '👤 You' : '👥 Stranger'}
                                            </p>
                                            <p className="text-sm">{msg.text}</p>
                                            <p className="text-xs opacity-70 mt-1">{msg.timestamp}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {/* Auto-scroll anchor */}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Message Input */}
            <div className="p-4 bg-white/5 border-t border-white/10">
                <form onSubmit={onSendMessage} className="flex space-x-3">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full bg-white/10 border border-white/20 rounded-full px-4 py-3 text-black placeholder-black/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            placeholder="Type your message..."
                            maxLength={200}
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black/40 text-xs">
                            {message.length}/200
                        </div>
                    </div>
                    <Button
                        type="submit"
                        disabled={!message.trim()}
                        className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-black border-0 rounded-full px-6 py-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </form>

                <div className="flex justify-center mt-3">
                    <p className="text-black/40 text-xs">
                        💡 Be respectful and kind in your conversation
                    </p>
                </div>
            </div>
        </Card>
    );
};
