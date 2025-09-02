import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { Play, LogOut } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const [isExitHovered, setIsExitHovered] = useState(false);
  const [isPlayHovered, setIsPlayHovered] = useState(false);

  const handlePlay = () => {
    // Navigate to the game container page
    navigate("/game");
  };

  const handleExit = () => {
    // In a real application, this might close the app
    // For web, we'll just show an alert
    if (window.confirm("Are you sure you want to exit the game?")) {
      // Try to close the window, but most browsers will block this
      if (window.opener) {
        window.close();
      } else {
        // Fallback - redirect to a goodbye page or reload
        alert("Thanks for playing NNC Campus Quest!");
        window.location.reload();
      }
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  };

  const titleVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        delay: 0.2,
      },
    },
  };

  const floatingAnimation = {
    y: ["-5px", "5px"],
    transition: {
      y: {
        duration: 2,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut",
      },
    },
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-gradient-to-b from-blue-900 to-indigo-900 flex flex-col items-center justify-center">
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        {/* Books */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.2 }}
          transition={{ duration: 1 }}
          className="absolute top-10 left-10"
        >
          <img
            src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&q=80"
            alt="Books"
            className="w-32 h-32 object-contain opacity-30"
          />
        </motion.div>

        {/* Graduation cap */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.2 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="absolute bottom-20 right-20"
        >
          <img
            src="https://images.unsplash.com/photo-1535982330050-f1c2fb79ff78?w=300&q=80"
            alt="Graduation Cap"
            className="w-40 h-40 object-contain opacity-30"
          />
        </motion.div>

        {/* School building */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.15 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="absolute bottom-10 left-1/4"
        >
          <img
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=400&q=80"
            alt="School Building"
            className="w-64 h-48 object-contain opacity-20"
          />
        </motion.div>

        {/* Animated particles */}
        {Array.from({ length: 20 }).map((_, index) => (
          <motion.div
            key={index}
            className="absolute rounded-full bg-white opacity-20"
            style={{
              width: Math.random() * 10 + 5,
              height: Math.random() * 10 + 5,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30],
              opacity: [0.2, 0, 0.2],
              transition: {
                duration: Math.random() * 5 + 5,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
                delay: Math.random() * 5,
              },
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <motion.div
        className="z-10 flex flex-col items-center justify-center gap-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Game title */}
        <motion.div
          className="text-center"
          variants={titleVariants}
          animate={floatingAnimation}
        >
          <h1 className="text-6xl font-bold text-white mb-2 tracking-wider drop-shadow-lg">
            NNC Campus Quest
          </h1>
          <p className="text-xl text-blue-200 italic">
            Master School Policies Through Word Puzzles
          </p>
        </motion.div>

        {/* Buttons container */}
        <div className="flex flex-col gap-6 items-center">
          {/* Play button */}
          <motion.div variants={itemVariants}>
            <Button
              variant="default"
              size="lg"
              onClick={handlePlay}
              onMouseEnter={() => setIsPlayHovered(true)}
              onMouseLeave={() => setIsPlayHovered(false)}
              className="bg-green-600 hover:bg-green-700 text-white px-12 py-6 text-xl rounded-full transition-all duration-300 shadow-lg hover:shadow-green-500/50"
            >
              <motion.div
                className="flex items-center gap-2"
                animate={isPlayHovered ? { scale: 1.05 } : { scale: 1 }}
              >
                <Play className="mr-2" />
                Play Game
              </motion.div>
            </Button>
          </motion.div>

          {/* Exit button */}
          <motion.div variants={itemVariants}>
            <Button
              variant="outline"
              size="lg"
              onClick={handleExit}
              onMouseEnter={() => setIsExitHovered(true)}
              onMouseLeave={() => setIsExitHovered(false)}
              className="border-red-400 text-red-400 hover:bg-red-500 hover:text-white px-12 py-6 text-xl rounded-full transition-all duration-300"
            >
              <motion.div
                className="flex items-center gap-2"
                animate={isExitHovered ? { scale: 1.05 } : { scale: 1 }}
              >
                <LogOut className="mr-2" />
                Exit
              </motion.div>
            </Button>
          </motion.div>
        </div>

        {/* Footer text */}
        <motion.p
          variants={itemVariants}
          className="text-blue-300 text-sm mt-8 opacity-70"
        >
          © 2025 NNC Campus Quest - Learn School Policies Through Fun
        </motion.p>
      </motion.div>
    </div>
  );
};

export default Home;
