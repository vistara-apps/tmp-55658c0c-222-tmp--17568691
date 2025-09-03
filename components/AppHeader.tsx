    'use client';

    import { ConnectWallet } from '@coinbase/onchainkit/wallet';

    export default function AppHeader() {
      return (
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-display">VibeFinder</h1>
            <p className="text-body">Stop doomscrolling, start discovering: Your AI guide to trending local spots.</p>
          </div>
          <ConnectWallet />
        </header>
      );
    }
  