import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Lock, Check, Star } from "lucide-react";

interface Level {
  id: number;
  title: string;
  difficulty: 1 | 2 | 3; // 1 = Easy, 2 = Medium, 3 = Hard
  completed: boolean;
  unlocked: boolean;
  words: number; // Number of words to complete in this level
  thumbnail: string;
}

interface LevelSelectionProps {
  levels?: Level[];
  onSelectLevel?: (levelId: number) => void;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onBack?: () => void;
}

const LevelSelection = ({
  levels = defaultLevels,
  onSelectLevel = () => {},
  currentPage = 0,
  onPageChange = () => {},
  onBack = () => {},
}: LevelSelectionProps) => {
  const [activePage, setActivePage] = useState(currentPage);
  const levelsPerPage = 6;
  const totalPages = Math.ceil(levels.length / levelsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setActivePage(newPage);
      onPageChange(newPage);
    }
  };

  const currentLevels = levels.slice(
    activePage * levelsPerPage,
    (activePage + 1) * levelsPerPage,
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-4xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-primary mb-2">
            Select a Level
          </h1>
          <p className="text-muted-foreground">
            Complete levels to unlock new challenges about school policies
          </p>
        </header>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ staggerChildren: 0.1 }}
        >
          {currentLevels.map((level) => (
            <motion.div
              key={level.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              whileHover={{ scale: level.unlocked ? 1.03 : 1 }}
            >
              <Card
                className={`overflow-hidden h-full ${!level.unlocked ? "opacity-70" : ""}`}
              >
                <div className="relative">
                  <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                    <img
                      src={
                        level.thumbnail ||
                        `https://api.dicebear.com/7.x/shapes/svg?seed=level-${level.id}`
                      }
                      alt={`Level ${level.id}`}
                      className="w-full h-full object-cover"
                    />
                    {level.completed && (
                      <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
                        <Check className="h-4 w-4 text-white" />
                      </div>
                    )}
                    {!level.unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Lock className="h-10 w-10 text-white/80" />
                      </div>
                    )}
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-lg">{level.title}</h3>
                    <Badge variant={level.completed ? "secondary" : "outline"}>
                      {level.completed ? "Completed" : `${level.words} words`}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < level.difficulty ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
                        />
                      ))}
                    </div>
                    <Button
                      size="sm"
                      disabled={!level.unlocked}
                      onClick={() => onSelectLevel(level.id)}
                    >
                      {level.unlocked ? "Play" : "Locked"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(activePage - 1)}
              disabled={activePage === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="text-sm">
              Page {activePage + 1} of {totalPages}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(activePage + 1)}
              disabled={activePage === totalPages - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// Default levels data for demonstration
const defaultLevels: Level[] = [
  {
    id: 1,
    title: "School Basics",
    difficulty: 1,
    completed: true,
    unlocked: true,
    words: 5,
    thumbnail:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80",
  },
  {
    id: 2,
    title: "Classroom Rules",
    difficulty: 1,
    completed: true,
    unlocked: true,
    words: 6,
    thumbnail:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80",
  },
  {
    id: 3,
    title: "Attendance Policy",
    difficulty: 2,
    completed: false,
    unlocked: true,
    words: 7,
    thumbnail:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80",
  },
  {
    id: 4,
    title: "Dress Code",
    difficulty: 2,
    completed: false,
    unlocked: true,
    words: 8,
    thumbnail:
      "https://images.unsplash.com/photo-1520923642038-b4259acecbd7?w=800&q=80",
  },
  {
    id: 5,
    title: "Academic Integrity",
    difficulty: 3,
    completed: false,
    unlocked: false,
    words: 10,
    thumbnail:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
  },
  {
    id: 6,
    title: "Technology Use",
    difficulty: 2,
    completed: false,
    unlocked: false,
    words: 8,
    thumbnail:
      "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=80",
  },
  {
    id: 7,
    title: "Campus Safety",
    difficulty: 3,
    completed: false,
    unlocked: false,
    words: 12,
    thumbnail:
      "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
  },
  {
    id: 8,
    title: "Student Rights",
    difficulty: 3,
    completed: false,
    unlocked: false,
    words: 15,
    thumbnail:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80",
  },
];

export default LevelSelection;
