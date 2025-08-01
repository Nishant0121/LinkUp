
import games from "@/data/games.json";
import GameCard from "../components/custom/GameCard";

export default function Game() {
    return (
        <main className="p-10 bg-transparent min-h-screen">
            <h1 className="text-4xl font-bold mb-2">Entertainment First, Always</h1>
            <p className="text-gray-600 mb-10">
                Not just another social network. A playground for spontaneous connections and creative expression.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {games.map((game, index) => (
                    <GameCard key={index} {...game} />
                ))}
            </div>
        </main>
    );
}
