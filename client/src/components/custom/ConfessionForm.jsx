import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';

export const ConfessionForm = ({ roomId, onSubmit }) => {
    const [text, setText] = useState('');
    const [anonymous, setAnonymous] = useState(true);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSubmit(text, anonymous);
        setText('');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label htmlFor="confession">Your Confession</Label>
                <Input
                    id="confession"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Share your confession..."
                    className="mt-1"
                    required
                />
            </div>

            <RadioGroup
                value={anonymous ? 'anonymous' : 'public'}
                onValueChange={(value) => setAnonymous(value === 'anonymous')}
                className="flex gap-4"
            >
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="anonymous" id="anonymous" />
                    <Label htmlFor="anonymous">Post Anonymously</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="public" id="public" />
                    <Label htmlFor="public">Post as Yourself</Label>
                </div>
            </RadioGroup>

            <Button type="submit" className="w-full">
                Post Confession
            </Button>
        </form>
    );
};