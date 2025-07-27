import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Edit3, Send } from 'lucide-react';

const StatementSubmission = ({
    statements,
    onStatementChange,
    lieIndex,
    onLieIndexChange,
    onSubmit
}) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                        <Edit3 className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Your Turn!
                    </CardTitle>
                    <p className="text-white/80">
                        Submit 3 statements - 2 truths and 1 lie
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        {[0, 1, 2].map(index => (
                            <div key={index} className="space-y-2">
                                <Label className="text-white font-medium">
                                    Statement {index + 1}
                                </Label>
                                <Input
                                    value={statements[index]}
                                    onChange={(e) => onStatementChange(index, e.target.value)}
                                    placeholder={`Enter your ${index === 0 ? 'first' : index === 1 ? 'second' : 'third'} statement...`}
                                    className="bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-400"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="space-y-4">
                        <Label className="text-white font-medium">
                            Which statement is the lie?
                        </Label>
                        <RadioGroup
                            value={lieIndex?.toString()}
                            onValueChange={(value) => onLieIndexChange(parseInt(value))}
                            className="space-y-3"
                        >
                            {[0, 1, 2].map(index => (
                                <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                                    <RadioGroupItem
                                        value={index.toString()}
                                        id={`lie-${index}`}
                                        className="border-white/30 text-blue-400"
                                    />
                                    <Label
                                        htmlFor={`lie-${index}`}
                                        className="text-white cursor-pointer flex-1"
                                    >
                                        Statement {index + 1}
                                        {statements[index] && (
                                            <span className="block text-sm text-white/70 mt-1 truncate">
                                                "{statements[index]}"
                                            </span>
                                        )}
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>

                    <Button
                        onClick={onSubmit}
                        disabled={statements.some(s => !s) || lieIndex === null}
                        className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-5 h-5 mr-2" />
                        Submit Statements
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};

export default StatementSubmission;