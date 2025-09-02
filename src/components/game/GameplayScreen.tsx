import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import {
  Shuffle,
  RefreshCw,
  HelpCircle,
  CheckCircle2,
  Keyboard,
} from "lucide-react";

interface Level {
  id: number;
  title: string;
  difficulty: 1 | 2 | 3;
  words: string[];
  hints: string[];
  completed: boolean;
  unlocked: boolean;
  thumbnail?: string;
}

interface GameplayScreenProps {
  level: Level;
  onComplete: () => void;
  onBack: () => void;
}

const GameplayScreen = ({
  level,
  onComplete = () => {},
  onBack = () => {},
}: GameplayScreenProps) => {
  const targetWords = level?.words || ["BADGE", "CAMPUS", "STUDENT", "POLICY"];
  const policyHint =
    level?.hints?.[0] ||
    "Students must wear their ID badges at all times while on campus.";
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<
    { letter: string; index: number }[]
  >([]);
  const [completedWords, setCompletedWords] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentWord, setCurrentWord] = useState("");
  const [keyboardMode, setKeyboardMode] = useState(true);

  // Generate scrambled letters from target words
  useEffect(() => {
    const allLetters = targetWords.join("").split("");
    const shuffled = [...allLetters].sort(() => Math.random() - 0.5);
    setScrambledLetters(shuffled);
    setProgress(0);
    setCompletedWords([]);
  }, [targetWords]);

  // Update progress when words are completed
  useEffect(() => {
    const newProgress = (completedWords.length / targetWords.length) * 100;
    setProgress(newProgress);

    if (completedWords.length === targetWords.length) {
      setShowLevelComplete(true);
    }
  }, [completedWords, targetWords]);

  // Keyboard input handler
  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (!keyboardMode) return;

      const key = event.key.toUpperCase();

      // Handle letter input
      if (/^[A-Z]$/.test(key) && scrambledLetters.includes(key)) {
        const availableIndex = scrambledLetters.findIndex(
          (letter, index) =>
            letter === key &&
            !selectedLetters.some((item) => item.index === index),
        );

        if (availableIndex !== -1) {
          setSelectedLetters((prev) => [
            ...prev,
            { letter: key, index: availableIndex },
          ]);
          setCurrentWord((prev) => prev + key);
        }
      }

      // Handle Enter key (submit word)
      else if (key === "ENTER" && selectedLetters.length > 0) {
        handleWordSubmit();
      }

      // Handle Backspace (remove last letter)
      else if (key === "BACKSPACE" && selectedLetters.length > 0) {
        setSelectedLetters((prev) => prev.slice(0, -1));
        setCurrentWord((prev) => prev.slice(0, -1));
      }

      // Handle Escape (clear word)
      else if (key === "ESCAPE") {
        handleClearWord();
      }

      // Handle Space (shuffle letters)
      else if (key === " ") {
        event.preventDefault();
        handleShuffleLetters();
      }
    },
    [keyboardMode, scrambledLetters, selectedLetters],
  );

  // Add keyboard event listener
  useEffect(() => {
    if (keyboardMode) {
      window.addEventListener("keydown", handleKeyPress);
      return () => window.removeEventListener("keydown", handleKeyPress);
    }
  }, [handleKeyPress, keyboardMode]);

  const handleLetterClick = (letter: string, index: number) => {
    // Add letter to selected letters
    setSelectedLetters([...selectedLetters, { letter, index }]);
  };

  const handleWordSubmit = () => {
    const word = selectedLetters.map((item) => item.letter).join("");

    // Check if word is in target words and not already completed
    if (targetWords.includes(word) && !completedWords.includes(word)) {
      // Show celebration animation
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 1500);

      // Add to completed words
      setCompletedWords([...completedWords, word]);

      // Clear selected letters
      setSelectedLetters([]);
      setCurrentWord("");
    } else {
      // Shake animation for incorrect word
      const wordElement = document.getElementById("word-formation");
      if (wordElement) {
        wordElement.classList.add("shake");
        setTimeout(() => wordElement.classList.remove("shake"), 500);
      }
    }
  };

  const handleClearWord = () => {
    setSelectedLetters([]);
    setCurrentWord("");
  };

  const handleShuffleLetters = () => {
    setScrambledLetters([...scrambledLetters].sort(() => Math.random() - 0.5));
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-slate-100 p-4">
      {/* Level indicator and progress */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-lg px-4 py-2 bg-white">
            Level {level?.id || 1}
          </Badge>
          <Button
            variant={keyboardMode ? "default" : "outline"}
            size="sm"
            onClick={() => setKeyboardMode(!keyboardMode)}
            className="flex items-center gap-1"
          >
            <Keyboard className="h-4 w-4" />
            {keyboardMode ? "Keyboard" : "Mouse"}
          </Button>
        </div>
        <Progress value={progress} className="w-1/2 h-3" />
        <Button variant="outline" onClick={onBack} className="bg-white">
          Back
        </Button>
      </div>

      {/* Policy hint card */}
      <Card className="w-full max-w-4xl p-6 mb-6 bg-white shadow-md">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-lg font-semibold">
            {level?.title || "Policy Hint"}:
          </h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowHint(!showHint)}
                >
                  <HelpCircle className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Click for a hint</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <p className="text-gray-700">{policyHint}</p>
        {showHint && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
            <p className="text-amber-800 text-sm">
              {level?.hints?.join(", ") ||
                "Look for words related to school identification and locations."}
            </p>
          </div>
        )}
        {keyboardMode && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-blue-800 text-sm font-medium mb-2">
              Keyboard Controls:
            </p>
            <div className="text-blue-700 text-xs space-y-1">
              <p>• Type letters to select them</p>
              <p>• Press ENTER to submit word</p>
              <p>• Press BACKSPACE to remove last letter</p>
              <p>• Press ESCAPE to clear word</p>
              <p>• Press SPACE to shuffle letters</p>
            </div>
          </div>
        )}
      </Card>

      {/* Word formation area */}
      <Card
        id="word-formation"
        className="w-full max-w-4xl p-6 mb-6 bg-white shadow-md min-h-[100px] flex items-center justify-center"
      >
        <div className="flex gap-2">
          {keyboardMode ? (
            currentWord.length > 0 ? (
              currentWord.split("").map((letter, idx) => (
                <motion.div
                  key={`typed-${idx}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-12 h-12 flex items-center justify-center bg-green-500 text-white font-bold text-xl rounded-md"
                >
                  {letter}
                </motion.div>
              ))
            ) : (
              <p className="text-gray-400">Type letters to form a word</p>
            )
          ) : selectedLetters.length > 0 ? (
            selectedLetters.map((item, idx) => (
              <motion.div
                key={`selected-${idx}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-12 h-12 flex items-center justify-center bg-blue-500 text-white font-bold text-xl rounded-md"
              >
                {item.letter}
              </motion.div>
            ))
          ) : (
            <p className="text-gray-400">Select letters to form a word</p>
          )}
        </div>
      </Card>

      {/* Action buttons */}
      <div className="flex gap-4 mb-6">
        <Button
          onClick={handleWordSubmit}
          disabled={
            keyboardMode
              ? currentWord.length === 0
              : selectedLetters.length === 0
          }
        >
          Submit Word {keyboardMode && "(Enter)"}
        </Button>
        <Button
          variant="outline"
          onClick={handleClearWord}
          disabled={
            keyboardMode
              ? currentWord.length === 0
              : selectedLetters.length === 0
          }
        >
          Clear {keyboardMode && "(Esc)"}
        </Button>
        <Button variant="ghost" onClick={handleShuffleLetters}>
          <Shuffle className="mr-2 h-4 w-4" /> Shuffle{" "}
          {keyboardMode && "(Space)"}
        </Button>
      </div>

      {/* Scrambled letters */}
      <div className="w-full max-w-4xl grid grid-cols-8 gap-3 mb-6">
        {scrambledLetters.map((letter, index) => {
          const isSelected = selectedLetters.some(
            (item) => item.index === index,
          );
          const isUsedInKeyboard = keyboardMode && currentWord.includes(letter);
          return (
            <motion.div
              key={`letter-${index}`}
              whileHover={!keyboardMode ? { scale: 1.1 } : {}}
              whileTap={!keyboardMode ? { scale: 0.95 } : {}}
              className={`w-12 h-12 flex items-center justify-center rounded-md font-bold text-xl ${
                keyboardMode
                  ? isUsedInKeyboard
                    ? "bg-green-300 text-green-800"
                    : "bg-yellow-200 text-gray-700"
                  : isSelected
                    ? "bg-gray-300 text-gray-500"
                    : "bg-yellow-400 text-gray-800 hover:bg-yellow-500 cursor-pointer"
              }`}
              onClick={() =>
                !keyboardMode && !isSelected && handleLetterClick(letter, index)
              }
            >
              {letter}
            </motion.div>
          );
        })}
      </div>

      {/* Completed words */}
      <Card className="w-full max-w-4xl p-6 bg-white shadow-md">
        <h3 className="text-lg font-semibold mb-4">Completed Words:</h3>
        <div className="flex flex-wrap gap-3">
          {targetWords.map((word, index) => {
            const isCompleted = completedWords.includes(word);
            return (
              <div
                key={`word-${index}`}
                className={`px-4 py-2 rounded-md flex items-center gap-2 ${isCompleted ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-400"}`}
              >
                {isCompleted && <CheckCircle2 className="h-4 w-4" />}
                {isCompleted ? word : "?".repeat(word.length)}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Celebration animation */}
      {showCelebration && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="relative">
            <motion.div
              className="text-6xl font-bold text-green-500"
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{
                scale: [0.5, 1.2, 1],
                rotate: [-10, 10, 0],
                transition: { duration: 0.6 },
              }}
            >
              Great Job!
            </motion.div>
            {/* Confetti effect */}
            <div className="absolute inset-0 -z-10">
              {Array.from({ length: 50 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: [
                      "#FF6B6B",
                      "#4ECDC4",
                      "#FFE66D",
                      "#1A535C",
                      "#FF9F1C",
                    ][i % 5],
                    top: "50%",
                    left: "50%",
                  }}
                  initial={{ x: 0, y: 0 }}
                  animate={{
                    x: Math.random() * 400 - 200,
                    y: Math.random() * 400 - 200,
                    opacity: [1, 0],
                    scale: [0, 1, 0.5],
                    transition: { duration: 1.5, delay: i * 0.02 },
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Level complete dialog */}
      <AlertDialog open={showLevelComplete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Level Complete!</AlertDialogTitle>
            <AlertDialogDescription>
              Congratulations! You've completed all the words for this level.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-6">
            <motion.div
              className="flex justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1, transition: { delay: 0.3 } }}
            >
              <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>
            </motion.div>
          </div>
          <AlertDialogFooter>
            <AlertDialogAction onClick={onComplete}>
              Continue to Next Level
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default GameplayScreen;
