import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Home() {

    const { user } = useAuth();
    console.log(user);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-transparent text-center px-4 relative">
            <h1 className="text-6xl sm:text-8xl font-bold font-audiowide tracking-widest mb-6">LINK - UP</h1>
            <p className="text-lg sm:text-xl text-gray-700 mb-10 leading-relaxed">
                Connect, play, and express yourself in real-time<br />
                with friends and strangers alike. Experience<br />
                entertainment like never before.
            </p>

            <div className="flex gap-4 mb-12">
                <button className="bg-black text-white px-6 py-3 rounded-full text-lg hover:bg-gray-800 transition">
                    Start Playing
                </button>
                <button className=" backdrop-blur-lg border-1 border-black text-black px-6 py-3 rounded-full text-lg hover:bg-burlwood-dark transition">
                    Create Account
                </button>
            </div>
        </div>
    );
}
