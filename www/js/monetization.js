/**
 * Escape the Office - Monetization & Google AdMob Engine
 * Supports native AdMob (Android/iOS via Capacitor) & Browser Preview Simulator
 */

export const ADMOB_CONFIG = {
  // Official Google AdMob Production & Test IDs
  android: {
    banner: "ca-app-pub-3940256099942544/6300978111", // Google test banner
    interstitial: "ca-app-pub-4390255739766710/6332129072",
    rewarded: "ca-app-pub-4390255739766710/1175081877"
  },
  ios: {
    banner: "ca-app-pub-3940256099942544/2934735716",
    interstitial: "ca-app-pub-3940256099942544/4411468910",
    rewarded: "ca-app-pub-3940256099942544/1712485313"
  },
  isTesting: false // Set to false for production AdMob IDs
};

export class MonetizationManager {
  static shiftsSinceLastAd = 0;
  static INTERSTITIAL_FREQUENCY = 3; // Show interstitial every 3 games
  static isAdShowing = false;
  static admobPlugin = null;

  static init() {
    console.log('[MonetizationManager] Initializing monetization engine...');
    const setupPlugin = () => {
      // Detect Capacitor native AdMob plugin if available
      if (window.Capacitor && window.Capacitor.isNativePlatform()) {
        try {
          const AdMob = window.Capacitor?.Plugins?.AdMob;
          if (AdMob) {
            this.admobPlugin = AdMob;
            this.admobPlugin.initialize({
              requestTrackingAuthorization: true,
              initializeForTesting: ADMOB_CONFIG.isTesting
            }).then(() => {
              console.log('[AdMob] Native AdMob plugin initialized successfully');
              this.preloadAds();
            }).catch(err => console.warn('[AdMob] Init warning:', err));
          } else {
            console.log('[MonetizationManager] AdMob plugin not found on window.Capacitor.Plugins');
          }
        } catch (e) {
          console.warn('[AdMob] Native plugin load failed, using fallback simulator', e);
        }
      } else {
        console.log('[MonetizationManager] Running in web/preview mode. Built-in interactive Ad simulator active.');
      }
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', () => setupPlugin());
    } else {
      setupPlugin();
    }
  }

  static isNoAdsPurchased() {
    return localStorage.getItem('escape_office_no_ads') === 'true';
  }

  static setNoAdsPurchased(val = true) {
    localStorage.setItem('escape_office_no_ads', val ? 'true' : 'false');
  }

  static async preloadAds() {
    if (!this.admobPlugin || this.isNoAdsPurchased()) return;
    const isIOS = window.Capacitor?.getPlatform() === 'ios';
    const config = isIOS ? ADMOB_CONFIG.ios : ADMOB_CONFIG.android;

    try {
      await this.admobPlugin.prepareInterstitial({
        adId: config.interstitial,
        isTesting: ADMOB_CONFIG.isTesting
      });
      console.log('[AdMob] Interstitial ad preloaded');
    } catch (err) {
      console.warn('[AdMob] Interstitial preload warning:', err);
    }

    try {
      await this.admobPlugin.prepareRewardVideoAd({
        adId: config.rewarded,
        isTesting: ADMOB_CONFIG.isTesting
      });
      console.log('[AdMob] Rewarded video preloaded');
    } catch (err) {
      console.warn('[AdMob] Rewarded video preload warning:', err);
    }
  }

  /**
   * Rewarded Ad: Second chance revive when caught or burned out
   */
  static showRewardedRevive(onSuccess, onCancel) {
    this.showRewardedAd({
      title: "☕ SECOND CHANCE COFFEE REVIVE!",
      sponsor: "Sponsored by OmniCorp Breakroom Espresso",
      rewardDesc: "Revive with 50% stress reduced & continue your shift!",
      onReward: () => {
        if (onSuccess) onSuccess();
      },
      onDismiss: () => {
        if (onCancel) onCancel();
      }
    });
  }

  /**
   * Rewarded Ad: Free Daily Coins (+150 Coins)
   */
  static showRewardedFreeCoins(onSuccess) {
    this.showRewardedAd({
      title: "🪙 FREE OFFICE COINS BOOST",
      sponsor: "Sponsored by Executive Office Supplies",
      rewardDesc: "+150 Free Coins added to your wallet!",
      onReward: () => {
        if (onSuccess) onSuccess(150);
      }
    });
  }

  /**
   * Rewarded Ad: 2x Coin & Score Multiplier after shift
   */
  static showRewardedDoubleRewards(coinsWon, onSuccess) {
    this.showRewardedAd({
      title: "⭐ DOUBLE YOUR SHIFT REWARDS!",
      sponsor: "Sponsored by Corporate Overtime Bonus",
      rewardDesc: `Double your earnings: +${coinsWon} extra coins & 2x score!`,
      onReward: () => {
        if (onSuccess) onSuccess();
      }
    });
  }

  /**
   * Interstitial Ad: Shown periodically between shifts
   */
  static checkAndShowInterstitial() {
    if (this.isNoAdsPurchased()) return;
    this.shiftsSinceLastAd++;
    if (this.shiftsSinceLastAd >= this.INTERSTITIAL_FREQUENCY) {
      this.shiftsSinceLastAd = 0;
      this.showInterstitialAd();
    }
  }

  static async showInterstitialAd() {
    if (this.isNoAdsPurchased()) return;
    if (this.admobPlugin) {
      try {
        await this.admobPlugin.showInterstitial();
        this.preloadAds();
        return;
      } catch (err) {
        console.warn('[AdMob] Native interstitial failed, falling back to simulated modal', err);
      }
    }
    // Web / Simulator Fallback
    this.showSimulatedAdModal({
      title: "📢 SPONSORED BREAK",
      sponsor: "CloudCorp Workstations & ergonomic office desks",
      duration: 3,
      isRewarded: false
    });
  }

  /**
   * Core Rewarded Ad invocation with native AdMob or Simulator
   * Supports both:
   * 1. showRewardedAd("revive" | "double_coins" | "free_coins", callback)
   * 2. showRewardedAd({ title, sponsor, rewardDesc, onReward, onDismiss })
   */
  static async showRewardedAd(optionsOrType, maybeCallback) {
    let options = {};
    if (typeof optionsOrType === 'string') {
      const type = optionsOrType;
      const callback = typeof maybeCallback === 'function' ? maybeCallback : () => {};
      if (type === 'revive') {
        options = {
          title: "☕ SECOND CHANCE COFFEE REVIVE!",
          sponsor: "Sponsored by OmniCorp Breakroom Espresso",
          rewardDesc: "Revive with 50% stress reduced & continue your shift!",
          onReward: callback
        };
      } else if (type === 'free_coins') {
        options = {
          title: "🪙 FREE OFFICE COINS BOOST",
          sponsor: "Sponsored by Executive Office Supplies",
          rewardDesc: "+150 Free Coins added to your wallet!",
          onReward: callback
        };
      } else if (type === 'double_coins') {
        options = {
          title: "⭐ DOUBLE YOUR SHIFT REWARDS!",
          sponsor: "Sponsored by Corporate Overtime Bonus",
          rewardDesc: "Double your earnings & 2x shift score!",
          onReward: callback
        };
      } else {
        options = {
          title: "🎁 REWARDED VIDEO AD",
          sponsor: "OmniCorp Official Partner",
          rewardDesc: "Complete ad to claim your reward",
          onReward: callback
        };
      }
    } else if (optionsOrType && typeof optionsOrType === 'object') {
      options = optionsOrType;
    }

    const { title, sponsor, rewardDesc, onReward, onDismiss } = options;

    if (this.admobPlugin) {
      try {
        const result = await this.admobPlugin.showRewardVideoAd();
        this.preloadAds();
        if (onReward) {
          onReward(result);
          return;
        }
      } catch (err) {
        console.warn('[AdMob] Native rewarded failed, falling back to simulator', err);
      }
    }

    // Web / Offline / Preview Simulator
    this.showSimulatedAdModal({
      title: title || "🎁 REWARDED VIDEO AD",
      sponsor: sponsor || "OmniCorp Official Partner",
      rewardDesc: rewardDesc || "Complete ad to claim your reward",
      duration: 5,
      isRewarded: true,
      onReward,
      onDismiss
    });
  }

  /**
   * Sleek, high-polish simulated ad modal for testing & web play
   */
  static showSimulatedAdModal({ title, sponsor, rewardDesc, duration = 5, isRewarded = true, onReward, onDismiss }) {
    if (this.isAdShowing) return;
    this.isAdShowing = true;

    const overlay = document.getElementById('ad-simulator-modal');
    if (!overlay) {
      console.warn('[MonetizationManager] Ad simulator element missing, granting reward directly.');
      this.isAdShowing = false;
      if (onReward) onReward();
      return;
    }

    const titleEl = document.getElementById('ad-sim-title');
    const sponsorEl = document.getElementById('ad-sim-sponsor');
    const descEl = document.getElementById('ad-sim-desc');
    const timerEl = document.getElementById('ad-sim-timer');
    const closeBtn = document.getElementById('ad-sim-close');
    const rewardBar = document.getElementById('ad-sim-progress');

    if (titleEl) titleEl.textContent = title;
    if (sponsorEl) sponsorEl.textContent = sponsor;
    if (descEl) descEl.textContent = rewardDesc || '';

    overlay.classList.remove('hidden');
    if (closeBtn) {
      closeBtn.disabled = true;
      closeBtn.style.opacity = '0.4';
      closeBtn.textContent = `Reward in ${duration}s`;
    }

    let remaining = duration;
    if (timerEl) timerEl.textContent = `${remaining}s`;
    if (rewardBar) rewardBar.style.width = '0%';

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      remaining = Math.max(0, Math.ceil(duration - elapsed));
      const pct = Math.min(100, (elapsed / duration) * 100);

      if (timerEl) timerEl.textContent = `${remaining}s`;
      if (rewardBar) rewardBar.style.width = `${pct}%`;

      if (remaining <= 0) {
        clearInterval(interval);
        if (closeBtn) {
          closeBtn.disabled = false;
          closeBtn.style.opacity = '1';
          closeBtn.textContent = 'CLAIM REWARD & CLOSE ✕';
          closeBtn.className = 'btn btn-primary';
        }
      } else {
        if (closeBtn) closeBtn.textContent = `Reward in ${remaining}s`;
      }
    }, 100);

    const cleanup = (rewardClaimed) => {
      clearInterval(interval);
      overlay.classList.add('hidden');
      this.isAdShowing = false;
      if (rewardClaimed && onReward) {
        onReward();
      } else if (!rewardClaimed && onDismiss) {
        onDismiss();
      }
    };

    closeBtn.onclick = () => {
      if (remaining <= 0) {
        cleanup(true);
      } else if (!isRewarded) {
        cleanup(false);
      }
    };
  }

  /**
   * Handle In-App Purchases (IAP)
   */
  static buyIapItem(productId) {
    switch (productId) {
      case 'remove_ads':
        this.setNoAdsPurchased(true);
        alert('🎉 "Remove Ads" pass activated! All interstitial & banner ads are permanently disabled.');
        return { success: true, message: 'Ads Removed' };

      case 'coins_tier1': // 500 Coins
        window.game?.player;
        if (window.PlayerProfileManager) {
          window.PlayerProfileManager.addCoins(500);
        }
        alert('🪙 Purchased 500 Office Coins! Check your balance in the shop.');
        return { success: true, message: '+500 Coins Added' };

      case 'coins_tier2': // 2,500 Coins
        if (window.PlayerProfileManager) {
          window.PlayerProfileManager.addCoins(2500);
        }
        alert('💰 Purchased 2,500 Office Coins! Executive vault unlocked.');
        return { success: true, message: '+2500 Coins Added' };

      case 'vip_roles':
        if (window.PlayerProfileManager) {
          const p = window.PlayerProfileManager.get();
          ['intern', 'junior_dev', 'qa_engineer', 'designer', 'senior_dev', 'hr_specialist', 'it_support'].forEach(r => {
            if (!p.unlockedRoles.includes(r)) p.unlockedRoles.push(r);
          });
          window.PlayerProfileManager.save();
        }
        alert('👔 VIP Corporate Pass Activated! All 7 employee roles unlocked.');
        return { success: true, message: 'All Roles Unlocked' };

      default:
        return { success: false, message: 'Unknown product ID' };
    }
  }

  static async purchaseIAP(productId) {
    return this.buyIapItem(productId);
  }
}

// Attach to window for global access across modules and vanilla scripts
if (typeof window !== 'undefined') {
  window.MonetizationManager = MonetizationManager;
  window.ADMOB_CONFIG = ADMOB_CONFIG;
}
