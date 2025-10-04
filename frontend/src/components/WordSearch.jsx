import React, { useState } from "react";
import forestImg from "../phaser/assets/forest.png";

// Placeholder mascot image (replace with actual avatar later)
// Mascot removed as requested

const WORDS = [
    "BISEJ",
    "DIL¸EḰ",
    "IST",
    "JESḴEN",
    "KAKU",
    "QESḴEḴ",
    "TENEḴSEN",
    "X̱I¸LEM",
];
const GRID_SIZE = 9;

const WORD_MEANINGS = {
    "BISEJ": "pinecone",
    "DIL¸EḰ": "strawberry",
    "IST": "deer",
    "JESḴEN": "raven",
    "KAKU": "bear",
    "QESḴEḴ": "robin",
    "TENEḴSEN": "hummingbird",
    "X̱I¸LEM": "rope (forest vines/uses)",
};

// Utility to generate a grid with random letters and place words
function generateGrid(words, size) {
    let grid = Array.from({ length: size }, () => Array(size).fill(null));
    const placedWords = [];

    const directions = [
        { dr: 0, dc: 1 },   // Horizontal
        { dr: 1, dc: 0 },   // Vertical
        { dr: 1, dc: 1 },   // Diagonal down-right
        { dr: 1, dc: -1 },  // Diagonal down-left
    ];

    // Attempt to place each word
    for (const word of words) {
        let placed = false;
        let attempts = 0;

        while (!placed && attempts < 100) {
            attempts++;
            
            // Choose a random direction, starting position
            const dir = directions[Math.floor(Math.random() * directions.length)];
            const row = Math.floor(Math.random() * size);
            const col = Math.floor(Math.random() * size);

            // Check if the word fits and doesn't conflict
            let canPlace = true;
            const path = [];
            for (let i = 0; i < word.length; i++) {
                const r = row + i * dir.dr;
                const c = col + i * dir.dc;

                if (r < 0 || r >= size || c < 0 || c >= size) {
                    canPlace = false;
                    break;
                }
                if (grid[r][c] !== null && grid[r][c] !== word[i]) {
                    canPlace = false;
                    break;
                }
                path.push({ r, c, char: word[i] });
            }

            // If it fits, place it
            if (canPlace) {
                path.forEach(p => {
                    grid[p.r][p.c] = p.char;
                });
                placedWords.push({ word, path });
                placed = true;
            }
        }
        if (!placed) {
            console.error(`Could not place word: ${word}`);
            // Handle the case where a word can't be placed, maybe regenerate or throw error
        }
    }

    // Fill the rest of the grid with random letters
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (grid[r][c] === null) {
                grid[r][c] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
            }
        }
    }

    return grid;
}

const WordSearch = ({ width = 900, height = 560 }) => {
    const [foundWords, setFoundWords] = useState([]);
    const [foundPaths, setFoundPaths] = useState([]); // Store paths of found words
    const [grid] = useState(() => generateGrid(WORDS, GRID_SIZE));
    const [isDragging, setIsDragging] = useState(false);
    const [startCell, setStartCell] = useState(null);
    const [currentSelection, setCurrentSelection] = useState([]);
    const [lastFoundWord, setLastFoundWord] = useState(null); // For the popup

    // Assign a unique color to each word
    const wordColors = ["#FFB347", "#77DD77", "#AEC6CF", "#FF6961", "#F49AC2", "#B39EB5", "#FFD700", "#03C03C"];

    const getSelectedCells = (start, end) => {
        if (!start || !end) return [];
        const cells = [];
        const { row: r0, col: c0 } = start;
        const { row: r1, col: c1 } = end;

        const dr = Math.sign(r1 - r0);
        const dc = Math.sign(c1 - c0);

        // Only allow straight lines (horizontal, vertical, diagonal)
        if (r0 !== r1 && c0 !== c1 && Math.abs(r1 - r0) !== Math.abs(c1 - c0)) {
            return [];
        }

        let currentRow = r0;
        let currentCol = c0;

        while (true) {
            cells.push(`${currentRow},${currentCol}`);
            if (currentRow === r1 && currentCol === c1) break;
            currentRow += dr;
            currentCol += dc;
        }
        return cells;
    };

    const handleMouseDown = (row, col) => {
        setIsDragging(true);
        setStartCell({ row, col });
        setCurrentSelection([`${row},${col}`]);
    };

    const handleMouseEnter = (row, col) => {
        if (isDragging && startCell) {
            setCurrentSelection(getSelectedCells(startCell, { row, col }));
        }
    };

    const handleMouseUp = () => {
        if (!isDragging || currentSelection.length < 2) {
            setIsDragging(false);
            setStartCell(null);
            setCurrentSelection([]);
            return;
        }

        const selectedWord = currentSelection.map(key => {
            const [r, c] = key.split(',').map(Number);
            return grid[r][c];
        }).join('');

        const reversedWord = selectedWord.split('').reverse().join('');

        if (WORDS.includes(selectedWord) && !foundWords.includes(selectedWord)) {
            setFoundWords(prev => [...prev, selectedWord]);
            setFoundPaths(prev => [...prev, ...currentSelection]);
            setLastFoundWord(selectedWord); // Show popup
        } else if (WORDS.includes(reversedWord) && !foundWords.includes(reversedWord)) {
            setFoundWords(prev => [...prev, reversedWord]);
            setFoundPaths(prev => [...prev, ...currentSelection]);
            setLastFoundWord(reversedWord); // Show popup
        }

        setIsDragging(false);
        setStartCell(null);
        setCurrentSelection([]);
    };


    // Check if selected cells form a word
    const checkWord = (selectedCells) => {
        const positions = selectedCells.map(key => key.split(",").map(Number));
        if (positions.length < 2) return null;
        // Check if all positions are in a straight line
        const [r0, c0] = positions[0];
        const [r1, c1] = positions[positions.length - 1];
        const dr = r1 - r0;
        const dc = c1 - c0;
        const len = positions.length;
        // Normalize direction
        const dirR = dr === 0 ? 0 : dr / Math.abs(dr);
        const dirC = dc === 0 ? 0 : dc / Math.abs(dc);
        // Build word from grid
        let word = "";
        for (let i = 0; i < len; i++) {
            const rr = r0 + i * dirR;
            const cc = c0 + i * dirC;
            if (rr < 0 || cc < 0 || rr >= GRID_SIZE || cc >= GRID_SIZE) return null;
            word += grid[rr][cc];
        }
        if (WORDS.includes(word) && !foundWords.includes(word)) {
            setFoundWords([...foundWords, word]);
        }
    };

    const handleCellClick = (row, col) => {
        // This function is no longer used for word selection
    };
    // White window is slightly smaller than background
    // Make the white window scale to 85% of the background size
    const windowWidth = Math.floor(width * 0.85);
    const windowHeight = Math.floor(height * 0.85);

    return (
        <div
            style={{
                width: width,
                height: height,
                background: `url(${forestImg})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    background: "rgba(255,255,255,0.94)",
                    borderRadius: "24px",
                    boxShadow: "0 8px 48px rgba(0,0,0,0.18)",
                    padding: "1.2rem 1rem 1rem 1rem",
                    width: windowWidth,
                    height: windowHeight,
                    maxWidth: windowWidth,
                    maxHeight: windowHeight,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    position: "relative",
                    overflow: "hidden",
                    boxSizing: "border-box",
                    border: "none",
                }}
            >
                <div style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    boxSizing: "border-box",
                    overflow: "auto"
                }}>
                    <h1 style={{
                        textAlign: "center",
                        fontWeight: "900",
                        fontSize: "2.9rem",
                        marginBottom: "0.2rem",
                        color: "#333",
                        fontFamily: "sans-serif",
                        maxWidth: "100%"
                    }}>Word Search</h1>
                    <div style={{
                        textAlign: "center",
                        marginBottom: "0.5rem",
                        color: "#666",
                        fontSize: "1rem",
                        fontFamily: "sans-serif",
                        maxWidth: "90%"
                    }}>
                        Escape from the forest by finding all the hidden words!
                    </div>
                    <div style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '100%',
                        gap: '1rem',
                        marginTop: '1rem'
                    }}>
                        {/* Left Word List */}
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "1fr",
                            gap: "1.5rem",
                            width: "120px"
                        }}>
                            {WORDS.slice(0, 4).map((word) => (
                                <div key={word} style={{
                                    background: "#fff",
                                    borderRadius: "4px",
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                                    padding: "0.4rem 0.6rem",
                                    textAlign: "center",
                                    fontWeight: "bold",
                                    fontSize: "0.9rem",
                                    color: foundWords.includes(word) ? "#aaa" : "#333",
                                    fontFamily: "sans-serif",
                                    border: "1px solid #eee",
                                    textDecoration: foundWords.includes(word) ? "line-through" : "none",
                                    transition: 'all 0.2s'
                                }}>{word}</div>
                            ))}
                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: `repeat(${GRID_SIZE}, 2.5rem)`,
                                gap: "0.25rem",
                                background: "#83aea9ff",
                                borderRadius: "12px",
                                boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
                                padding: "0.7rem",
                                userSelect: "none", // Prevent text selection during drag
                            }}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp} // End drag if mouse leaves grid
                            >
                            {grid.map((rowArr, rowIdx) =>
                                rowArr.map((letter, colIdx) => {
                                    const key = `${rowIdx},${colIdx}`;
                                    
                                    let cellColor = "#fff";
                                    let cellText = "#333";
                                    let cellBorder = "1px solid #ddd";

                                    const isFound = foundPaths.includes(key);
                                    const isSelected = currentSelection.includes(key);

                                    if (isFound) {
                                        cellColor = "#2c3e50"; // A nice green color
                                        cellText = "#fff";
                                        cellBorder = "1px solid #2c3e50";
                                    }

                                    if (isSelected) {
                                        cellColor = "#65c489ff"; // Dark blue/charcoal
                                        cellText = "#fff";
                                        cellBorder = "1px solid #65c489ff";
                                    }

                                    return (
                                        <div
                                            key={key}
                                            onMouseDown={() => handleMouseDown(rowIdx, colIdx)}
                                            onMouseEnter={() => handleMouseEnter(rowIdx, colIdx)}
                                            style={{
                                                width: "2.5rem",
                                                height: "2.5rem",
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                background: cellColor,
                                                color: cellText,
                                                border: cellBorder,
                                                fontWeight: "bold",
                                                cursor: "pointer",
                                                borderRadius: "8px",
                                                transition: "background 0.2s, color 0.2s",
                                                boxShadow: isSelected ? "0 0 8px rgba(44, 62, 80, 0.5)" : "0 1px 3px rgba(0,0,0,0.05)",
                                            }}
                                        >
                                            {letter}
                                        </div>
                                    );
                                })
                            )}
                            </div>
                        {/* Right Word List */}
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "1fr",
                            gap: "1.5rem",
                            width: "120px"
                        }}>
                            {WORDS.slice(4, 8).map((word) => (
                                <div key={word} style={{
                                    background: "#fff",
                                    borderRadius: "4px",
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                                    padding: "0.4rem 0.6rem",
                                    textAlign: "center",
                                    fontWeight: "bold",
                                    fontSize: "0.9rem",
                                    color: foundWords.includes(word) ? "#aaa" : "#333",
                                    fontFamily: "sans-serif",
                                    border: "1px solid #eee",
                                    textDecoration: foundWords.includes(word) ? "line-through" : "none",
                                    transition: 'all 0.2s'
                                }}>{word}</div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            {lastFoundWord && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 100,
                }}>
                    <div style={{
                        background: '#fff',
                        padding: '2rem 3rem',
                        borderRadius: '16px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                        textAlign: 'center',
                        border: '1px solid #eee',
                    }}>
                        <h2 style={{ fontSize: '2rem', color: '#333', margin: '0 0 0.5rem 0' }}>You found it!</h2>
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2c3e50', margin: '0' }}>{lastFoundWord}</p>
                        <p style={{ fontSize: '1.2rem', color: '#666', margin: '0.5rem 0 1.5rem 0' }}>
                            Meaning: "{WORD_MEANINGS[lastFoundWord]}"
                        </p>
                        <button
                            onClick={() => setLastFoundWord(null)}
                            style={{
                                background: '#2c3e50',
                                color: '#fff',
                                border: 'none',
                                padding: '0.8rem 1.5rem',
                                borderRadius: '8px',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                            }}
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WordSearch;