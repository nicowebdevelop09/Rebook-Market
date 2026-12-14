import React, { useState } from 'react';
import { MessageCircle, Send, Tag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ChatDrawer: React.FC = () => {
  const {
    currentUser,
    chats,
    activeChatId,
    setActiveChatId,
    isChatOpen,
    setIsChatOpen,
    sendChatMessage,
    openListingDetail,
  } = useApp();

  const [text, setText] = useState('');
  const [offerVal, setOfferVal] = useState('');

  if (!isChatOpen || !currentUser) return null;

  const userChats = chats.filter((c) => c.participants.includes(currentUser.uid));
  const selectedChat =
    userChats.find((c) => c.id === activeChatId) || userChats[0] || null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat || !text.trim()) return;
    await sendChatMessage(selectedChat.id, text);
    setText('');
  };

  const handleSendOffer = async () => {
    if (!selectedChat || !offerVal) return;
    const amt = parseFloat(offerVal);
    if (isNaN(amt) || amt <= 0) return;
    await sendChatMessage(
      selectedChat.id,
      `Proposta d'acquisto: offro €${amt.toFixed(2)} per "${selectedChat.listingTitle}".`,
      amt
    );
    setOfferVal('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl sm:flex-row">
        {/* Thread list */}
        <div className="w-full border-b border-slate-200 bg-slate-50 sm:w-64 sm:border-b-0 sm:border-r">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <MessageCircle className="h-4 w-4 text-brand-500" />
              Chat Trattative
            </h2>
            <button
              onClick={() => setIsChatOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 sm:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto sm:max-h-[calc(100vh-65px)]">
            {userChats.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">
                Nessuna conversazione attiva. Apri un annuncio e clicca "Contatta in Chat".
              </p>
            ) : (
              userChats.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveChatId(c.id)}
                  className={`flex w-full items-center gap-2.5 border-b border-slate-100 p-3 text-left transition ${
                    selectedChat?.id === c.id ? 'bg-white shadow-sm' : 'hover:bg-slate-100'
                  }`}
                >
                  <img
                    src={c.listingImage}
                    alt={`Copertina di ${c.listingTitle}`}
                    className="h-11 w-9 shrink-0 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {c.listingTitle}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {c.buyerId === currentUser.uid ? c.sellerName : c.buyerName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {c.lastMessage}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Active Conversation */}
        <div className="flex flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            {selectedChat ? (
              <div className="min-w-0">
                <button
                  onClick={() => {
                    setIsChatOpen(false);
                    openListingDetail(selectedChat.listingId);
                  }}
                  className="truncate text-sm font-extrabold text-slate-900 hover:text-brand-600"
                >
                  {selectedChat.listingTitle}
                </button>
                <p className="text-xs text-slate-500">
                  Prezzo annuncio: €{selectedChat.listingPrice.toFixed(2)}
                </p>
              </div>
            ) : (
              <span className="text-sm font-bold text-slate-500">Seleziona una chat</span>
            )}
            <button
              onClick={() => setIsChatOpen(false)}
              className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 sm:block"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {selectedChat?.messages.map((m) => {
              const mine = m.senderId === currentUser.uid;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                      mine
                        ? 'bg-brand-500 text-white'
                        : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {m.offerAmount && (
                      <div className="mb-1 inline-flex items-center gap-1 rounded bg-black/15 px-2 py-0.5 text-[10px] font-bold">
                        <Tag className="h-3 w-3" /> OFFERTA €{m.offerAmount.toFixed(2)}
                      </div>
                    )}
                    <p>{m.text}</p>
                  </div>
                  <span className="mt-1 text-[10px] text-slate-400">
                    {m.senderName} •{' '}
                    {new Date(m.createdAt).toLocaleTimeString('it-IT', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              );
            })}
          </div>

          {selectedChat && (
            <div className="border-t border-slate-200 bg-white p-3">
              {/* Quick offer */}
              <div className="mb-2 flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  placeholder="Offri prezzo €"
                  value={offerVal}
                  onChange={(e) => setOfferVal(e.target.value)}
                  className="w-32 rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendOffer}
                  className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
                >
                  Invia proposta
                </button>
              </div>

              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Scrivi un messaggio in tempo reale (Firestore chats)..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
