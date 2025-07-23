// UserOutfitsPage.jsx
import React, { useState, useEffect } from 'react';
import { User, Calendar, TrendingUp, Filter, SortAsc, SortDesc } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import OutfitCard from '../components/custom/OutfitCard';

const UserOutfitsPage = () => {
    const [outfits, setOutfits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('newest');
    const [filterTag, setFilterTag] = useState('all');
    const [filteredOutfits, setFilteredOutfits] = useState([]);

    // Mock data based on your API response structure
    const mockData = {
        "outfits": [
            {
                "_id": "688103b659afcf73f41b7ac0",
                "images": [
                    "https://res.cloudinary.com/dvmsssno2/image/upload/v1753285556/outfits/rstkfplcfnel9kxyytgn.png"
                ],
                "uploader": {
                    "_id": "6877ce540f01160705fec61e",
                    "username": "Nish"
                },
                "description": "hello",
                "tags": ["ky", "mg"],
                "averageRating": 9,
                "ratings": [
                    {
                        "userId": "6877ce540f01160705fec61e",
                        "score": 8,
                        "emoji": "🤔",
                        "ratedAt": "2025-07-23T15:46:06.727Z",
                        "_id": "688103be59afcf73f41b7ac3"
                    },
                    {
                        "userId": "6874f13d9d949e1ba9845a1b",
                        "score": 10,
                        "emoji": "🔥",
                        "ratedAt": "2025-07-23T15:46:09.926Z",
                        "_id": "688103c159afcf73f41b7ac7"
                    }
                ],
                "createdAt": "2025-07-23T15:45:58.999Z",
                "updatedAt": "2025-07-23T15:45:58.999Z",
                "__v": 2
            },
            {
                "_id": "6881036e59afcf73f41b7ab6",
                "images": [],
                "uploader": {
                    "_id": "6877ce540f01160705fec61e",
                    "username": "Nish"
                },
                "description": "good boy",
                "tags": ["goat", "no"],
                "averageRating": 9,
                "ratings": [
                    {
                        "userId": "6877ce540f01160705fec61e",
                        "score": 8,
                        "emoji": "🤔",
                        "ratedAt": "2025-07-23T15:45:17.611Z",
                        "_id": "6881038d59afcf73f41b7ab9"
                    },
                    {
                        "userId": "6874f13d9d949e1ba9845a1b",
                        "score": 10,
                        "emoji": "🔥",
                        "ratedAt": "2025-07-23T15:45:26.759Z",
                        "_id": "6881039659afcf73f41b7abd"
                    }
                ],
                "createdAt": "2025-07-23T15:44:46.824Z",
                "updatedAt": "2025-07-23T15:44:46.825Z",
                "__v": 2
            },
            {
                "_id": "688102a759afcf73f41b7aa9",
                "images": [
                    "https://res.cloudinary.com/dvmsssno2/image/upload/v1753285276/outfits/jqxxwmhojknq2dto8ody.png",
                    "https://res.cloudinary.com/dvmsssno2/image/upload/v1753285286/outfits/aliqrjvq3mpoj3uvuvgo.png"
                ],
                "uploader": {
                    "_id": "6877ce540f01160705fec61e",
                    "username": "Nish"
                },
                "description": "namaste",
                "tags": ["clasy", "god"],
                "averageRating": 10,
                "ratings": [
                    {
                        "userId": "6877ce540f01160705fec61e",
                        "score": 10,
                        "emoji": "🔥",
                        "ratedAt": "2025-07-23T15:42:36.483Z",
                        "_id": "688102ec59afcf73f41b7ab0"
                    }
                ],
                "createdAt": "2025-07-23T15:41:27.996Z",
                "updatedAt": "2025-07-23T15:41:27.996Z",
                "__v": 1
            },
            {
                "_id": "688102a459afcf73f41b7aa7",
                "images": [
                    "https://res.cloudinary.com/dvmsssno2/image/upload/v1753285279/outfits/xfqxrvb15xswhhav3rnq.png",
                    "https://res.cloudinary.com/dvmsssno2/image/upload/v1753285283/outfits/xemztiitmlymhsa4co3m.png"
                ],
                "uploader": {
                    "_id": "6877ce540f01160705fec61e",
                    "username": "Nish"
                },
                "description": "namaste",
                "tags": ["clasy", "god"],
                "averageRating": 8.5,
                "ratings": [
                    {
                        "userId": "6877ce540f01160705fec61e",
                        "score": 10,
                        "emoji": "🔥",
                        "ratedAt": "2025-07-23T16:23:25.580Z",
                        "_id": "688102f059afcf73f41b7ab3"
                    },
                    {
                        "userId": "6874f13d9d949e1ba9845a1b",
                        "score": 7,
                        "emoji": "👌",
                        "ratedAt": "2025-07-23T16:10:16.018Z",
                        "_id": "68810968b8612dd65eb54904"
                    }
                ],
                "createdAt": "2025-07-23T15:41:24.993Z",
                "updatedAt": "2025-07-23T15:41:24.993Z",
                "__v": 2
            }
        ]
    };

    // Initialize data
    useEffect(() => {
        // In real app, this would be an API call
        // const fetchUserOutfits = async () => {
        //     try {
        //         const response = await getUserOutfits();
        //         setOutfits(response.data.outfits);
        //     } catch (error) {
        //         console.error("Error fetching user outfits:", error);
        //     } finally {
        //         setLoading(false);
        //     }
        // };
        // fetchUserOutfits();

        // Using mock data for demonstration
        setTimeout(() => {
            setOutfits(mockData.outfits);
            setLoading(false);
        }, 1000);
    }, []);

    // Filter and sort outfits
    useEffect(() => {
        let filtered = [...outfits];

        // Filter by tag
        if (filterTag !== 'all') {
            filtered = filtered.filter(outfit =>
                outfit.tags.some(tag => tag.toLowerCase().includes(filterTag.toLowerCase()))
            );
        }

        // Sort outfits
        switch (sortBy) {
            case 'newest':
                filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'oldest':
                filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'highest-rated':
                filtered.sort((a, b) => b.averageRating - a.averageRating);
                break;
            case 'lowest-rated':
                filtered.sort((a, b) => a.averageRating - b.averageRating);
                break;
            case 'most-ratings':
                filtered.sort((a, b) => b.ratings.length - a.ratings.length);
                break;
            default:
                break;
        }

        setFilteredOutfits(filtered);
    }, [outfits, sortBy, filterTag]);

    // Get unique tags for filter
    const allTags = [...new Set(outfits.flatMap(outfit => outfit.tags))];

    // Calculate stats
    const totalOutfits = outfits.length;
    const averageRating = outfits.length > 0
        ? (outfits.reduce((sum, outfit) => sum + outfit.averageRating, 0) / outfits.length).toFixed(1)
        : 0;
    const totalRatings = outfits.reduce((sum, outfit) => sum + outfit.ratings.length, 0);

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your outfits...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <User className="w-8 h-8 text-purple-600" />
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            My Outfits
                        </h1>
                    </div>
                    <p className="text-gray-600 text-lg">Your style journey and community feedback</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-3xl font-bold text-purple-600 mb-2">{totalOutfits}</div>
                        <div className="text-gray-600 flex items-center justify-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Total Outfits
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-3xl font-bold text-pink-600 mb-2">{averageRating}</div>
                        <div className="text-gray-600 flex items-center justify-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            Average Rating
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-3xl font-bold text-indigo-600 mb-2">{totalRatings}</div>
                        <div className="text-gray-600">Total Ratings Received</div>
                    </div>
                </div>

                {/* Filters and Sorting */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Filter className="w-5 h-5 text-gray-600" />
                            <span className="font-medium text-gray-700">Filters & Sorting</span>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                            {/* Tag Filter */}
                            <Select value={filterTag} onValueChange={setFilterTag}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Filter by tag" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Tags</SelectItem>
                                    {allTags.map(tag => (
                                        <SelectItem key={tag} value={tag}>
                                            {tag}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {/* Sort Options */}
                            <Select value={sortBy} onValueChange={setSortBy}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Sort by" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">
                                        <div className="flex items-center gap-2">
                                            <SortDesc className="w-4 h-4" />
                                            Newest First
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="oldest">
                                        <div className="flex items-center gap-2">
                                            <SortAsc className="w-4 h-4" />
                                            Oldest First
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="highest-rated">Highest Rated</SelectItem>
                                    <SelectItem value="lowest-rated">Lowest Rated</SelectItem>
                                    <SelectItem value="most-ratings">Most Ratings</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Active Filters */}
                    {filterTag !== 'all' && (
                        <div className="flex items-center gap-2 mt-4">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            <Badge
                                variant="secondary"
                                className="bg-purple-100 text-purple-700"
                            >
                                {filterTag}
                                <button
                                    onClick={() => setFilterTag('all')}
                                    className="ml-2 hover:text-purple-900"
                                >
                                    ×
                                </button>
                            </Badge>
                        </div>
                    )}
                </div>

                {/* Results Count */}
                <div className="mb-6">
                    <p className="text-gray-600">
                        Showing {filteredOutfits.length} of {totalOutfits} outfits
                    </p>
                </div>

                {/* Outfits Grid */}
                {filteredOutfits.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">👗</div>
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">
                            {filterTag !== 'all' ? 'No outfits found with this filter' : 'No outfits yet'}
                        </h3>
                        <p className="text-gray-500 mb-4">
                            {filterTag !== 'all'
                                ? 'Try adjusting your filters to see more results'
                                : 'Start sharing your amazing style!'
                            }
                        </p>
                        {filterTag !== 'all' && (
                            <Button
                                onClick={() => setFilterTag('all')}
                                variant="outline"
                            >
                                Clear Filters
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredOutfits.map((outfit) => (
                            <div key={outfit._id} className="relative">
                                <OutfitCard outfit={outfit} />

                                {/* Additional Info Overlay */}
                                <div className="absolute top-2 left-2 bg-white bg-opacity-90 backdrop-blur-sm rounded-lg px-2 py-1">
                                    <div className="text-xs text-gray-600">
                                        {formatDate(outfit.createdAt)}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {outfit.ratings.length} rating{outfit.ratings.length !== 1 ? 's' : ''}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserOutfitsPage;