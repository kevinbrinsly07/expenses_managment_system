import React, { useState, useEffect } from 'react';
import { CreditCard, ArrowLeft } from 'lucide-react';
import { cardService } from '../services/api';

interface CorporateCardsPageProps {
  userId: number;
  onBack: () => void;
}

interface Card {
  id: number;
  cardNumber: string;
  spendingLimit: number;
  currentSpent: number;
}

const CorporateCardsPage: React.FC<CorporateCardsPageProps> = ({ userId, onBack }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCards = async () => {
      try {
        setLoading(true);
        const response = await cardService.getCardsByUser(userId);
        setCards(response.data);
      } catch (error) {
        console.error('Error loading cards', error);
      } finally {
        setLoading(false);
      }
    };

    loadCards();
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EEEEEE] p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading corporate cards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEEEEE] p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-[#393E46] text-[#EEEEEE] rounded-lg hover:bg-[#222831] transition-all duration-200"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-[#222831]">Corporate Cards</h1>
        </div>

        {/* Main Content */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
          <div className="flex items-center gap-3 mb-6">
            <CreditCard size={24} className="text-[#00ADB5]" />
            <h2 className="text-2xl font-semibold text-[#222831]">Your Corporate Cards</h2>
          </div>

          {cards.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard size={48} className="text-[#393E46] mx-auto mb-4" />
              <p className="text-[#393E46] text-lg">No corporate cards assigned yet.</p>
              <p className="text-[#393E46]/70 mt-2">Contact your administrator to get assigned corporate cards.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards.map((card) => (
                <div
                  key={card.id}
                  className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <CreditCard size={20} className="text-[#00ADB5]" />
                    <span className="text-sm font-medium text-[#393E46]">Corporate Card</span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-[#393E46] mb-1">Card Number</p>
                      <p className="text-lg font-mono font-semibold text-[#222831]">
                        **** **** **** {card.cardNumber.slice(-4)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-[#393E46] mb-1">Limit</p>
                        <p className="text-lg font-semibold text-[#00ADB5]">
                          ${card.spendingLimit.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#393E46] mb-1">Spent</p>
                        <p className="text-lg font-semibold text-[#222831]">
                          ${card.currentSpent.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#393E46]/20">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#393E46]">Remaining</span>
                        <span className={`text-sm font-semibold ${
                          (card.spendingLimit - card.currentSpent) < (card.spendingLimit * 0.1)
                            ? 'text-red-500'
                            : 'text-[#00ADB5]'
                        }`}>
                          ${(card.spendingLimit - card.currentSpent).toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-2 bg-[#393E46]/20 rounded-full h-2">
                        <div
                          className="bg-[#00ADB5] h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min((card.currentSpent / card.spendingLimit) * 100, 100)}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CorporateCardsPage;