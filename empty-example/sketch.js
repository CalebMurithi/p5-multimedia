// ========== VALENTINE'S MINEFIELD GAME ==========
// A lucky hearts game with 1 in 5 win probability


// ========== GLOBAL VARIABLES ==========

// Game State
let gameState = {
  balance: 5000, // Starting with 5000 KES
  stake: 500,
  activeBet: false,
  lastResult: null,
  winCount: 0,
  lossCount: 0,
  totalDeposited: 5000,
  totalWithdrawn: 0
};

// Music Variables
let musicElement;
let musicIsPlaying = false;
let musicVolume = 0.6;

// Heart Animation Variables
let hearts = [];
let heartSpeed = 1;
let time = 0;
let clickableHearts = [];

// ========== SETUP FUNCTION ==========
function setup() {
  // Create canvas in p5-container
  let container = document.getElementById('p5-container');
  let w = min(800, windowWidth - 50);
  let h = min(600, windowHeight - 200);
  let canvas = createCanvas(w, h);
  canvas.parent('p5-container');
  
  // Initialize music element
  musicElement = document.getElementById('musicElement');
  musicElement.volume = musicVolume;
  
  // Initialize floating hearts
  initializeHearts();
  
  // Setup control panel listeners
  setupControlPanelListeners();
  
  // Show tutorial modal on load
  setTimeout(() => {
    showTutorial();
  }, 500);
  
  frameRate(60);
}

// ========== INITIALIZATION ==========

function initializeHearts() {
  hearts = [];
  clickableHearts = [];
  
  // Create 20 floating hearts for minefield
  for (let i = 0; i < 20; i++) {
    let heart = {
      x: random(0, width),
      y: random(-200, -50),
      vx: random(-1.5, 1.5),
      vy: random(0.8, 2.5),
      size: random(20, 45),
      rotation: random(TWO_PI),
      rotationSpeed: random(-0.03, 0.03),
      opacity: random(150, 255),
      wobble: random(0, TWO_PI),
      wobbleSpeed: random(0.02, 0.05),
      shimmer: random(0, TWO_PI),
      hue: random([330, 340, 350, 0, 10, 20]),
      claimed: false, // Whether this heart has been clicked in current bet
      isWinner: null // null = unclaimed, true = winner, false = loser
    };
    hearts.push(heart);
    clickableHearts.push(heart);
  }
}

function setupControlPanelListeners() {
  // Music Controls
  document.getElementById('playMusicBtn').onclick = playMusic;
  document.getElementById('pauseMusicBtn').onclick = pauseMusic;
  document.getElementById('volumeSlider').oninput = (e) => {
    musicVolume = parseFloat(e.target.value) / 100;
    document.getElementById('volValue').textContent = e.target.value;
    musicElement.volume = musicVolume;
  };

  // Stake Slider
  document.getElementById('stakeSlider').oninput = (e) => {
    let stake = parseFloat(e.target.value);
    gameState.stake = stake;
    document.getElementById('stakeValue').textContent = stake.toFixed(0);
    document.getElementById('potentialWin').textContent = (stake * 2).toFixed(0);
  };
}

// ========== MUSIC CONTROL FUNCTIONS ==========

function playMusic() {
  musicElement.play();
  musicIsPlaying = true;
  document.getElementById('musicStatus').textContent = 'Status: Playing ▶';
}

function pauseMusic() {
  musicElement.pause();
  musicIsPlaying = false;
  document.getElementById('musicStatus').textContent = 'Status: Paused ⏸';
}

// ========== GAME FUNCTIONS ==========

function placeBet() {
  // Check if enough balance
  if (gameState.stake > gameState.balance) {
    alert(`❌ Insufficient funds! You have KES ${gameState.balance.toFixed(0)}, but your stake is KES ${gameState.stake.toFixed(0)}`);
    return;
  }

  if (gameState.stake < 50) {
    alert('❌ Minimum stake is KES 50');
    return;
  }

  // Activate bet
  gameState.activeBet = true;
  gameState.lastResult = null;
  
  // Reset all hearts as unclaimed for this round
  for (let heart of hearts) {
    heart.claimed = false;
    heart.isWinner = null;
  }
  
  // Deduct stake from balance (will be returned + winnings or lost)
  gameState.balance -= gameState.stake;
  
  document.getElementById('betStatus').textContent = `Active Bet: KES ${gameState.stake.toFixed(0)} staked`;
  document.getElementById('gameStatus').textContent = 'Status: Click a Heart! 💕';
  document.getElementById('resultDisplay').innerHTML = '<p style="text-align: center; color: #d0d0d0;">Click a falling heart...</p>';
  
  updateBalanceDisplay();
}

function claimHeart(heartIndex) {
  // Only process if there's an active bet
  if (!gameState.activeBet) {
    return;
  }

  let heart = hearts[heartIndex];
  
  // Only allow one claim per bet round
  if (heart.claimed) {
    return;
  }

  heart.claimed = true;

  // Determine win or loss (1 in 2 chance to win - 50%)
  let winChance = random(0, 1);
  let isWinner = winChance < 0.5; // 50% = 1 in 2

  heart.isWinner = isWinner;

  // Update game state and balance
  if (isWinner) {
    gameState.lastResult = {
      type: 'WIN',
      amount: gameState.stake * 2,
      stake: gameState.stake
    };
    gameState.balance += gameState.stake * 2; // Return original stake + double as winnings
    gameState.winCount++;
    
    document.getElementById('resultDisplay').innerHTML = `
      <div style="text-align: center;">
        <p style="font-size: 24px; color: #00b651; text-shadow: 0 0 10px #00b651;">🎉 YOU WON! 🎉</p>
        <p style="color: #d0d0d0; margin: 10px 0;">Stake: KES ${gameState.stake.toFixed(0)} → Won: KES ${(gameState.stake * 2).toFixed(0)}</p>
        <p style="color: #ffbe0b; font-weight: bold;">Lucky heart found! 💚</p>
      </div>
    `;
    document.getElementById('gameStatus').textContent = 'Status: Winner! 🏆';
  } else {
    gameState.lastResult = {
      type: 'LOSS',
      amount: gameState.stake,
      stake: gameState.stake
    };
    gameState.lossCount++;
    
    document.getElementById('resultDisplay').innerHTML = `
      <div style="text-align: center;">
        <p style="font-size: 24px; color: #ff006e;">💔 You Lost 💔</p>
        <p style="color: #d0d0d0; margin: 10px 0;">Stake: KES ${gameState.stake.toFixed(0)} was lost</p>
        <p style="color: #ff006e;">Try again! Better luck next time...</p>
      </div>
    `;
    document.getElementById('gameStatus').textContent = 'Status: Lost. Play again? 🎲';
  }

  // Deactivate bet
  gameState.activeBet = false;
  document.getElementById('betStatus').textContent = `Last Result: ${gameState.lastResult.type}`;
  
  updateBalanceDisplay();

  // Play sound effect
  if (isWinner) {
    playWinSound();
  }
}

function resetGame() {
  gameState.balance = 5000;
  gameState.stake = 500;
  gameState.activeBet = false;
  gameState.lastResult = null;
  gameState.winCount = 0;
  gameState.lossCount = 0;
  gameState.totalDeposited = 5000;
  gameState.totalWithdrawn = 0;
  
  // Reset hearts
  for (let heart of hearts) {
    heart.claimed = false;
    heart.isWinner = null;
  }
  
  document.getElementById('stakeSlider').value = 500;
  document.getElementById('stakeValue').textContent = '500';
  document.getElementById('potentialWin').textContent = '1000';
  
  document.getElementById('betStatus').textContent = 'No active bet';
  document.getElementById('gameStatus').textContent = 'Status: Ready to Play 🎮';
  document.getElementById('resultDisplay').innerHTML = '<p style="text-align: center; color: #d0d0d0;">Waiting for a heart click...</p>';
  
  updateBalanceDisplay();
}

function updateBalanceDisplay() {
  document.getElementById('balanceAmount').textContent = gameState.balance.toFixed(2);
}

function playWinSound() {
  // Create a winning sound using p5.sound
  if (getAudioContext().state === 'suspended') {
    userStartAudio();
  }
  
  try {
    let osc = new p5.Oscillator();
    let env = new p5.Envelope();
    
    osc.setType('sine');
    env.setADSR(0.05, 0.1, 0.05, 0.1);
    
    osc.freq(600);
    osc.amp(0);
    osc.start();
    env.play(osc, 0.3);
    
    setTimeout(() => {
      osc.freq(800);
    }, 150);
    
    setTimeout(() => {
      osc.stop();
    }, 400);
  } catch (e) {
    console.log('Audio context not available');
  }
}

// Make functions globally accessible
window.placeBet = placeBet;
window.resetGame = resetGame;
window.showTutorial = showTutorial;
window.closeTutorial = closeTutorial;
window.depositFunds = depositFunds;
window.withdrawFunds = withdrawFunds;
window.showMpesaModal = showMpesaModal;
window.closeMpesaModal = closeMpesaModal;
window.initiateMpesaPayment = initiateMpesaPayment;

function showTutorial() {
  document.getElementById('tutorialModal').style.display = 'flex';
}

function closeTutorial() {
  document.getElementById('tutorialModal').style.display = 'none';
}

// ========== M-PESA INTEGRATION FUNCTIONS ==========

function showMpesaModal() {
  document.getElementById('mpesaModal').style.display = 'flex';
}

function closeMpesaModal() {
  document.getElementById('mpesaModal').style.display = 'none';
}

function initiateMpesaPayment() {
  let phone = document.getElementById('mpesaPhone').value;
  let amount = parseFloat(document.getElementById('mpesaAmount').value);
  
  // Validate phone number
  if (!phone || phone.length !== 12 || !phone.startsWith('254')) {
    alert('❌ Please enter a valid M-Pesa phone number (254XXXXXXXXX)');
    return;
  }
  
  // Validate amount
  if (isNaN(amount) || amount < 100) {
    alert('❌ Minimum deposit amount is KES 100');
    return;
  }
  
  // Simulate M-Pesa API call
  alert(`✅ M-Pesa Payment Initiated!\n\n📱 Phone: ${phone}\n💰 Amount: KES ${amount.toFixed(0)}\n\nYou will receive an M-Pesa prompt shortly. Enter your PIN to confirm.`);
  
  // Simulate processing delay
  setTimeout(() => {
    // In a real implementation, this would be an API callback from Safaricom
    simulateMpesaPaymentSuccess(phone, amount);
  }, 2000);
  
  closeMpesaModal();
}

function simulateMpesaPaymentSuccess(phone, amount) {
  // Add funds to account
  gameState.balance += amount;
  gameState.totalDeposited += amount;
  
  updateBalanceDisplay();
  
  alert(`🎉 M-Pesa Payment Successful!\n\n✅ Funds deposited: KES ${amount.toFixed(0)}\n💰 New Balance: KES ${gameState.balance.toFixed(0)}\n\nPhone: ${phone}`);
  
  document.getElementById('gameStatus').textContent = `Status: Deposited KES ${amount.toFixed(0)} via M-Pesa ✓`;
  
  // Clear input fields
  document.getElementById('mpesaPhone').value = '';
  document.getElementById('mpesaAmount').value = '';
}

// ========== BANKING FUNCTIONS ==========

function depositFunds() {
  let depositInput = document.getElementById('depositAmount');
  let amount = parseFloat(depositInput.value);
  
  if (isNaN(amount) || amount <= 0) {
    alert('❌ Please enter a valid amount greater than $0');
    return;
  }
  
  gameState.balance += amount;
  updateBalanceDisplay();
  
  depositInput.value = '';
  
  alert(`✅ Successfully deposited $${amount.toFixed(2)}!\n\nNew Balance: $${gameState.balance.toFixed(2)}`);
  document.getElementById('gameStatus').textContent = `Status: Deposited $${amount.toFixed(2)} ✓`;
}

function withdrawFunds() {
  let withdrawInput = document.getElementById('withdrawAmount');
  let amount = parseFloat(withdrawInput.value);
  
  if (isNaN(amount) || amount <= 0) {
    alert('❌ Please enter a valid amount greater than $0');
    return;
  }
  
  if (amount > gameState.balance) {
    alert(`❌ Insufficient balance!\n\nYour balance: $${gameState.balance.toFixed(2)}\nWithdrawal amount: $${amount.toFixed(2)}`);
    return;
  }
  
  gameState.balance -= amount;
  updateBalanceDisplay();
  
  withdrawInput.value = '';
  
  alert(`✅ Successfully withdrew $${amount.toFixed(2)}!\n\nRemaining Balance: $${gameState.balance.toFixed(2)}`);
  document.getElementById('gameStatus').textContent = `Status: Withdrew $${amount.toFixed(2)} ✓`;
}

// ========== MAIN DRAW LOOP ==========

function draw() {
  // Romantic minefield background
  let bg = color(10, 5, 15);
  background(bg);
  
  // Add subtle particle effect
  drawAmbientParticles();
  
  // Update and draw floating hearts
  updateAndDrawHearts();
  
  // Draw UI overlay
  drawUIOverlay();
  
  // Update time
  time += 0.016;
}

// ========== PARTICLE SYSTEM FOR AMBIANCE ==========

function drawAmbientParticles() {
  push();
  noFill();
  stroke(255, 100, 150);
  strokeWeight(0.5);
  
  for (let i = 0; i < 25; i++) {
    let x = (sin(time * 0.3 + i * 0.5) + 1) * (width / 2) + (i % 5) * 50;
    let y = (cos(time * 0.2 + i * 0.7) + 1) * (height / 2) + (i % 4) * 60;
    
    let opacity = 50 + 30 * sin(time + i);
    stroke(255, 100, 150, opacity);
    point(x, y);
  }
  pop();
}

// ========== HEART DRAWING & ANIMATION ==========

function updateAndDrawHearts() {
  for (let i = hearts.length - 1; i >= 0; i--) {
    let heart = hearts[i];
    
    // Update position
    heart.x += heart.vx * heartSpeed;
    heart.y += heart.vy * heartSpeed;
    
    // Add wobble motion (side to side)
    heart.wobble += heart.wobbleSpeed;
    heart.x += sin(heart.wobble) * 0.7 * heartSpeed;
    
    // Rotation
    heart.rotation += heart.rotationSpeed;
    
    // Reset if off-screen
    if (heart.y > height + 100 || heart.x < -100 || heart.x > width + 100) {
      hearts[i] = {
        x: random(0, width),
        y: -50,
        vx: random(-1.5, 1.5),
        vy: random(0.8, 2.5),
        size: random(20, 45),
        rotation: random(TWO_PI),
        rotationSpeed: random(-0.03, 0.03),
        opacity: random(150, 255),
        wobble: random(0, TWO_PI),
        wobbleSpeed: random(0.02, 0.05),
        shimmer: random(0, TWO_PI),
        hue: random([330, 340, 350, 0, 10, 20]),
        claimed: false,
        isWinner: null
      };
    }
    
    // Shimmer effect
    heart.shimmer += 0.05;
    let shimmerAmount = 150 + 100 * sin(heart.shimmer);
    
    // Change appearance based on claim status
    if (heart.claimed) {
      if (heart.isWinner) {
        shimmerAmount = 255; // Full brightness for winner
      } else {
        shimmerAmount = 100; // Dim for loser
      }
    }
    
    // Draw heart
    drawHeart(heart.x, heart.y, heart.size, heart.rotation, heart.hue, shimmerAmount, i);
    
    // Draw hover indicator
    checkHeartHover(heart, i);
  }
}

function drawHeart(x, y, size, rot, hue, opacity, index) {
  push();
  
  // Color with shimmer
  colorMode(HSB);
  
  // Special colors for claimed hearts
  let drawHue = hue;
  if (hearts[index].claimed) {
    if (hearts[index].isWinner) {
      drawHue = 120; // Green for winner
    } else {
      drawHue = 0; // Red for loser
    }
  }
  
  fill(drawHue, 200, 255, opacity);
  stroke(drawHue, 255, 200, opacity);
  strokeWeight(2);
  
  translate(x, y);
  rotate(rot);
  
  // Heart shape using bezier curves
  beginShape();
  
  // Left lobe
  bezier(
    -size/2, 0,
    -size * 0.8, -size * 0.6,
    -size * 0.5, -size * 0.8,
    0, -size * 0.3
  );
  
  // Right lobe
  bezier(
    0, -size * 0.3,
    size * 0.5, -size * 0.8,
    size * 0.8, -size * 0.6,
    size/2, 0
  );
  
  // Bottom point
  bezier(
    size/2, 0,
    size * 0.7, size * 0.6,
    0, size * 0.9,
    -size/2, 0
  );
  
  endShape(CLOSE);
  
  // Add glow effect
  noFill();
  stroke(drawHue, 100, 255, opacity * 0.4);
  strokeWeight(3);
  
  beginShape();
  bezier(
    -size/2, 0,
    -size * 0.8, -size * 0.6,
    -size * 0.5, -size * 0.8,
    0, -size * 0.3
  );
  bezier(
    0, -size * 0.3,
    size * 0.5, -size * 0.8,
    size * 0.8, -size * 0.6,
    size/2, 0
  );
  bezier(
    size/2, 0,
    size * 0.7, size * 0.6,
    0, size * 0.9,
    -size/2, 0
  );
  endShape();
  
  pop();
}

// ========== HOVER DETECTION & INTERACTION ==========

function checkHeartHover(heart, index) {
  let d = dist(mouseX, mouseY, heart.x, heart.y);
  
  // Check if hovering over heart
  if (d < heart.size + 10) {
    // Draw hover ring
    push();
    noFill();
    colorMode(HSB);
    
    let ringColor = gameState.activeBet ? 240 : 300; // Blue if bet active, purple if not
    stroke(ringColor, 255, 255);
    strokeWeight(3);
    ellipse(heart.x, heart.y, heart.size * 1.6);
    pop();
    
    // Draw tooltip
    fill(255);
    textAlign(CENTER);
    textSize(11);
    if (gameState.activeBet && !heart.claimed) {
      text('💰 Click to claim!', heart.x, heart.y - heart.size - 20);
    } else if (!gameState.activeBet) {
      text('🎲 Place bet first', heart.x, heart.y - heart.size - 20);
    }
  }
}

// ========== MOUSE INTERACTION ==========

function mousePressed() {
  // Check if clicking on a heart and there's an active bet
  if (gameState.activeBet) {
    for (let i = 0; i < hearts.length; i++) {
      let heart = hearts[i];
      let d = dist(mouseX, mouseY, heart.x, heart.y);
      
      if (d < heart.size + 15 && !heart.claimed) {
        claimHeart(i);
        return false;
      }
    }
  }
}

// ========== UI OVERLAY ==========

function drawUIOverlay() {
  push();
  fill(0, 217, 255);
  textAlign(LEFT);
  textSize(13);
  
  // Music status
  if (musicIsPlaying) {
    text('🎵 Music: Playing', 20, 30);
  } else {
    text('🎵 Music: Paused', 20, 30);
  }
  
  // Game status
  fill(255, 190, 11);
  textSize(12);
  text(`Game: ${gameState.activeBet ? 'BET ACTIVE' : 'Ready'} | Wins: ${gameState.winCount} | Losses: ${gameState.lossCount}`, 20, 50);
  
  // Instructions
  fill(150, 200, 220);
  textSize(11);
  text('🎲 Set stake → Place bet → Click a heart to claim your prize! 💕', 20, height - 20);
  
  pop();
}

// ========== RESPONSIVE CANVAS ==========

function windowResized() {
  if (document.getElementById('p5-container')) {
    let w = min(800, windowWidth - 50);
    let h = min(600, windowHeight - 200);
    resizeCanvas(w, h);
  }
}
