import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LevelSelection from "./LevelSelection";
import GameplayScreen from "./GameplayScreen";
import {
  saveGameProgress,
  getGameProgress,
  updateUserProfile,
} from "@/lib/database";

// Game states
export type GameState =
  | "menu"
  | "level-selection"
  | "gameplay"
  | "level-complete"
  | "game-complete";

// Level data structure
export interface Level {
  id: number;
  title: string;
  difficulty: 1 | 2 | 3;
  words: string[];
  hints: string[];
  completed: boolean;
  unlocked: boolean;
  thumbnail?: string;
}

interface GameContainerProps {
  onExit?: () => void;
}

const GameContainer: React.FC<GameContainerProps> = ({ onExit = () => {} }) => {
  // Game state management
  const [gameState, setGameState] = useState<GameState>("level-selection");
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [userId] = useState(() => {
    // Generate a simple user ID for demo purposes
    let id = localStorage.getItem("nnc_user_id");
    if (!id) {
      id = "user_" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("nnc_user_id", id);
    }
    return id;
  });
  const [levels, setLevels] = useState<Level[]>([
    {
      id: 1,
      title: "Attendance Policy",
      difficulty: 1,
      words: ["TARDY", "ABSENCE", "EXCUSED"],
      hints: [
        "Being late to class",
        "Not being present in class",
        "Approved reason for missing class",
      ],
      completed: false,
      unlocked: true,
      thumbnail:
        "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80",
    },
    {
      id: 2,
      title: "Dress Code",
      difficulty: 1,
      words: ["UNIFORM", "APPROPRIATE", "NEAT"],
      hints: [
        "Standard clothing for all students",
        "Suitable for school environment",
        "Clean and tidy appearance",
      ],
      completed: false,
      unlocked: false,
      thumbnail:
        "https://images.unsplash.com/photo-1520923642038-b4259acecbd7?w=800&q=80",
    },
    {
      id: 3,
      title: "Academic Integrity",
      difficulty: 2,
      words: ["PLAGIARISM", "CHEATING", "CITATION"],
      hints: [
        "Using someone else's work without credit",
        "Dishonest behavior during tests",
        "Properly referencing sources",
      ],
      completed: false,
      unlocked: false,
      thumbnail:
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
    },
    {
      id: 4,
      title: "Technology Use",
      difficulty: 2,
      words: ["DEVICE", "INTERNET", "RESPONSIBLE"],
      hints: [
        "Electronic equipment used for learning",
        "Network connecting computers worldwide",
        "Using good judgment with technology",
      ],
      completed: false,
      unlocked: false,
      thumbnail:
        "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=80",
    },
    {
      id: 5,
      title: "Campus Safety",
      difficulty: 3,
      words: ["EMERGENCY", "EVACUATION", "PROCEDURE"],
      hints: [
        "Urgent situation requiring immediate action",
        "Leaving a building due to danger",
        "Official steps to follow during incidents",
      ],
      completed: false,
      unlocked: false,
      thumbnail:
        "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
    },
  ]);

  // Load game progress from database
  useEffect(() => {
    const loadProgress = async () => {
      const progress = await getGameProgress(userId);
      if (progress.length > 0) {
        const updatedLevels = levels.map((level) => {
          const levelProgress = progress.find((p) => p.level_id === level.id);
          return {
            ...level,
            completed: levelProgress?.completed || false,
          };
        });
        setLevels(updatedLevels);
      }
    };
    loadProgress();
  }, [userId]);

  // Update level unlock status based on completed levels
  useEffect(() => {
    const updatedLevels = [...levels];
    for (let i = 0; i < updatedLevels.length; i++) {
      // First level is always unlocked
      if (i === 0) {
        updatedLevels[i].unlocked = true;
        continue;
      }

      // Unlock next level if previous is completed
      if (i > 0 && updatedLevels[i - 1].completed) {
        updatedLevels[i].unlocked = true;
      }
    }
    setLevels(updatedLevels);
  }, [levels]);

  // Handle level selection
  const handleLevelSelect = (levelId: number) => {
    const level = levels.find((l) => l.id === levelId);
    if (level && level.unlocked) {
      setCurrentLevel(level);
      setGameState("gameplay");
    }
  };

  // Handle level completion
  const handleLevelComplete = async (levelId: number) => {
    const updatedLevels = levels.map((level) => {
      if (level.id === levelId) {
        return { ...level, completed: true };
      }
      return level;
    });

    setLevels(updatedLevels);
    setGameState("level-complete");

    // Save progress to database
    await saveGameProgress({
      user_id: userId,
      level_id: levelId,
      completed: true,
      completed_at: new Date().toISOString(),
    });

    // Update user profile
    const completedCount = updatedLevels.filter(
      (level) => level.completed,
    ).length;
    await updateUserProfile(userId, {
      levels_completed: completedCount,
      total_score: completedCount * 100, // Simple scoring system
    });

    // Check if all levels are completed
    const allCompleted = updatedLevels.every((level) => level.completed);
    if (allCompleted) {
      setTimeout(() => setGameState("game-complete"), 2000);
    } else {
      setTimeout(() => setGameState("level-selection"), 2000);
    }
  };

  // Handle returning to level selection
  const handleBackToLevels = () => {
    setGameState("level-selection");
    setCurrentLevel(null);
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100 p-6 rounded-xl shadow-lg">
      <AnimatePresence mode="wait">
        {gameState === "level-selection" && (
          <motion.div
            key="level-selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <LevelSelection
              levels={levels.map((level) => ({
                ...level,
                words: level.words.length,
              }))}
              onSelectLevel={handleLevelSelect}
              onBack={onExit}
            />
          </motion.div>
        )}

        {gameState === "gameplay" && currentLevel && (
          <motion.div
            key="gameplay"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <GameplayScreen
              level={currentLevel}
              onComplete={() => handleLevelComplete(currentLevel.id)}
              onBack={handleBackToLevels}
            />
          </motion.div>
        )}

        {gameState === "level-complete" && (
          <motion.div
            key="level-complete"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full flex flex-col items-center justify-center"
          >
            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <motion.h2
                className="text-3xl font-bold text-green-600 mb-4"
                initial={{ y: -20 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                Level Complete!
              </motion.h2>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="text-6xl mb-6"
              >
                🎉
              </motion.div>
              <p className="text-gray-600 mb-4">
                Great job mastering this policy!
              </p>
              <p className="text-sm text-gray-500">
                Returning to level selection...
              </p>
            </div>
          </motion.div>
        )}

        {gameState === "game-complete" && (
          <motion.div
            key="game-complete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full h-full flex flex-col items-center justify-center"
          >
            <div className="bg-white p-10 rounded-xl shadow-lg text-center max-w-md">
              <motion.h1
                className="text-4xl font-bold text-indigo-600 mb-6"
                initial={{ y: -30 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.3, type: "spring" }}
              >
                Congratulations!
              </motion.h1>
              <motion.div
                className="flex justify-center space-x-2 text-6xl mb-8"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6, type: "spring" }}
              >
                <span>🎓</span>
                <span>🏆</span>
                <span>🎊</span>
              </motion.div>
              <p className="text-gray-700 mb-8">
                You've mastered all the school policies! You're now a Campus
                Policy Expert!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium shadow-md hover:bg-indigo-700 transition-colors"
                onClick={() => setGameState("level-selection")}
              >
                Play Again
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GameContainer;
