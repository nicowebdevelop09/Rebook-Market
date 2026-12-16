"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuggestedArticlesDigest = exports.onOrderCreated = exports.onNewChatMessage = exports.onListingPriceDrop = void 0;
const admin = require("firebase-admin");
const firestore_1 = require("firebase-functions/v2/firestore");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const params_1 = require("firebase-functions/params");
const resend_1 = require("resend");
const stripe_1 = require("stripe");
admin.initializeApp();
const db = admin.firestore();
const RESEND_API_KEY = (0, params_1.defineSecret)('RESEND_API_KEY');
const STRIPE_SECRET_KEY = (0, params_1.defineSecret)('STRIPE_SECRET_KEY');
/**
 * Helper to send transactional email via Resend (compatible with SendGrid swap).
 */
async function sendEmail(params) {
    if (!params.apiKey || params.apiKey.includes('PLACEHOLDER')) {
        console.log(`[Email Dry-Run] To: ${params.to} | Subject: ${params.subject}`);
        return;
    }
    const resend = new resend_1.Resend(params.apiKey);
    await resend.emails.send({
        from: 'Rebook Market <notifiche@rebookmarket.it>',
        to: params.to,
        subject: params.subject,
        html: params.html,
    });
}
/**
 * 1. CLOUD FUNCTION: Avviso Automatico Ribasso Prezzo
 * Rileva quando `price` diminuisce su un documento `listings/{listingId}`,
 * recupera tutti gli utenti che hanno salvato l'annuncio nei `favorites`
 * con `notifyPriceDrop == true`, crea notifica in-app e invia email automatica.
 */
exports.onListingPriceDrop = (0, firestore_1.onDocumentUpdated)({
    document: 'listings/{listingId}',
    region: 'europe-west1',
    secrets: [RESEND_API_KEY],
}, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!before || !after)
        return;
    const oldPrice = Number(before.price);
    const newPrice = Number(after.price);
    if (!(newPrice > 0 && newPrice < oldPrice)) {
        return; // Nessun ribasso di prezzo
    }
    const listingId = event.params.listingId;
    const dropPercent = Math.round(((oldPrice - newPrice) / oldPrice) * 100);
    const favSnapshot = await db
        .collection('favorites')
        .where('listingId', '==', listingId)
        .where('notifyPriceDrop', '==', true)
        .get();
    if (favSnapshot.empty)
        return;
    const resendKey = RESEND_API_KEY.value();
    const batch = db.batch();
    for (const favDoc of favSnapshot.docs) {
        const { userId } = favDoc.data();
        const userSnap = await db.collection('users').doc(userId).get();
        if (!userSnap.exists)
            continue;
        const userData = userSnap.data();
        // In-app notification document
        const notifRef = db.collection('notifications').doc();
        batch.set(notifRef, {
            userId,
            type: 'price_drop',
            title: `Ribasso -${dropPercent}% su "${after.title}"`,
            body: `Il prezzo è sceso da €${oldPrice.toFixed(2)} a €${newPrice.toFixed(2)}.`,
            listingId,
            read: false,
            emailSent: Boolean(userData.email),
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // Push notification via FCM if mobile token is registered
        if (userData.fcmToken) {
            await admin.messaging().send({
                token: userData.fcmToken,
                notification: {
                    title: `Prezzo ribassato (-${dropPercent}%)!`,
                    body: `${after.title} ora a €${newPrice.toFixed(2)}`,
                },
                data: { listingId },
            });
        }
        // Automatic Email via Resend
        if (userData.email) {
            const recipientName = userData.firstName || userData.companyName || 'Lettore';
            await sendEmail({
                apiKey: resendKey,
                to: userData.email,
                subject: `Ribasso -${dropPercent}%: "${after.title}" ora a €${newPrice.toFixed(2)}`,
                html: `
            <div style="font-family: Arial, sans-serif; color: #0f172a;">
              <h2>Ciao ${recipientName}, ottima notizia su Rebook Market!</h2>
              <p>Un libro salvato nei tuoi preferiti ha appena subito un ribasso di prezzo:</p>
              <div style="border:1px solid #e2e8f0; border-radius:12px; padding:16px; margin:16px 0;">
                <p style="margin:0; font-size:18px; font-weight:bold;">${after.title}</p>
                <p style="margin:4px 0; color:#64748b;">ISBN: ${after.isbn}</p>
                <p style="margin:8px 0; font-size:16px;">
                  Da <s style="color:#94a3b8;">€${oldPrice.toFixed(2)}</s>
                  a <strong style="color:#ff4f38; font-size:20px;">€${newPrice.toFixed(2)}</strong>
                  (<strong>-${dropPercent}%</strong>)
                </p>
              </div>
              <a href="https://rebookmarket.it/listing/${listingId}"
                 style="display:inline-block; background:#ff4f38; color:#fff; padding:12px 20px; border-radius:8px; text-decoration:none; font-weight:bold;">
                Vai all'annuncio prima che venga venduto
              </a>
            </div>
          `,
            });
        }
    }
    await batch.commit();
});
/**
 * 2. CLOUD FUNCTION: Nuovo Messaggio Chat -> Notifica Push + Email
 */
exports.onNewChatMessage = (0, firestore_1.onDocumentCreated)({
    document: 'chats/{chatId}/messages/{messageId}',
    region: 'europe-west1',
    secrets: [RESEND_API_KEY],
}, async (event) => {
    const msg = event.data?.data();
    if (!msg)
        return;
    const chatSnap = await db.collection('chats').doc(event.params.chatId).get();
    if (!chatSnap.exists)
        return;
    const chat = chatSnap.data();
    const recipientId = chat.participants.find((uid) => uid !== msg.senderId);
    if (!recipientId)
        return;
    const recipientSnap = await db.collection('users').doc(recipientId).get();
    const recipient = recipientSnap.data();
    if (!recipient)
        return;
    await db.collection('notifications').add({
        userId: recipientId,
        type: 'chat',
        title: `Nuovo messaggio per "${chat.listingTitle}"`,
        body: `${msg.senderName}: ${msg.text}`,
        listingId: chat.listingId,
        read: false,
        emailSent: Boolean(recipient.email),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    if (recipient.email) {
        await sendEmail({
            apiKey: RESEND_API_KEY.value(),
            to: recipient.email,
            subject: `Nuovo messaggio su Rebook Market: ${chat.listingTitle}`,
            html: `<p><strong>${msg.senderName}</strong> ti ha scritto:</p><blockquote>${msg.text}</blockquote>`,
        });
    }
});
/**
 * 3. CLOUD FUNCTION: Calcolo Autoritativo Commissione Admin & Stripe Connect Escrow
 */
exports.onOrderCreated = (0, firestore_1.onDocumentCreated)({
    document: 'orders/{orderId}',
    region: 'europe-west1',
    secrets: [STRIPE_SECRET_KEY, RESEND_API_KEY],
}, async (event) => {
    const order = event.data?.data();
    if (!order)
        return;
    const settingsSnap = await db.collection('platform_settings').doc('global').get();
    const commissionPercent = settingsSnap.exists
        ? Number(settingsSnap.data()?.commissionPercent ?? 7.5)
        : 7.5;
    const isOnline = order.shippingMethod !== 'hand';
    const itemPrice = Number(order.itemPrice);
    const shippingCost = Number(order.shippingCost ?? 0);
    const platformFeeAmount = isOnline
        ? Number(((itemPrice * commissionPercent) / 100).toFixed(2))
        : 0;
    const sellerPayout = Number((itemPrice - platformFeeAmount).toFixed(2));
    const totalAmount = Number((itemPrice + shippingCost).toFixed(2));
    await event.data?.ref.update({
        platformFeePercent: isOnline ? commissionPercent : 0,
        platformFeeAmount,
        sellerPayout,
        totalAmount,
        verifiedByServerAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // Stripe Connect Escrow PaymentIntent (when configured)
    const stripeKey = STRIPE_SECRET_KEY.value();
    if (isOnline && stripeKey && !stripeKey.includes('PLACEHOLDER')) {
        const stripe = new stripe_1.default(stripeKey);
        const sellerSnap = await db.collection('users').doc(order.sellerId).get();
        const connectedAccountId = sellerSnap.data()?.stripeAccountId;
        if (connectedAccountId) {
            const paymentIntent = await stripe.paymentIntents.create({
                amount: Math.round(totalAmount * 100),
                currency: 'eur',
                application_fee_amount: Math.round(platformFeeAmount * 100),
                transfer_data: { destination: connectedAccountId },
                metadata: { orderId: event.params.orderId, isbn: order.isbn },
            });
            await event.data?.ref.update({ stripePaymentIntentId: paymentIntent.id });
        }
    }
});
/**
 * 4. CLOUD FUNCTION SCHEDULATA: Articoli Suggeriti per ISBN cercati e Categorie Preferite
 */
exports.sendSuggestedArticlesDigest = (0, scheduler_1.onSchedule)({
    schedule: 'every monday 09:00',
    timeZone: 'Europe/Rome',
    region: 'europe-west1',
    secrets: [RESEND_API_KEY],
}, async () => {
    const usersSnap = await db
        .collection('users')
        .where('marketingEmailConsent', '==', true)
        .get();
    const recentListingsSnap = await db
        .collection('listings')
        .where('status', '==', 'active')
        .limit(50)
        .get();
    const activeListings = recentListingsSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    }));
    const resendKey = RESEND_API_KEY.value();
    for (const userDoc of usersSnap.docs) {
        const u = userDoc.data();
        if (!u.email)
            continue;
        const matches = activeListings
            .filter((l) => u.savedIsbns?.includes(l.isbn) ||
            u.preferredCategories?.includes(l.category))
            .slice(0, 5);
        if (matches.length === 0)
            continue;
        const itemsHtml = matches
            .map((m) => `<li><strong>${m.title}</strong> (ISBN ${m.isbn}) — €${m.price.toFixed(2)}</li>`)
            .join('');
        await sendEmail({
            apiKey: resendKey,
            to: u.email,
            subject: 'Nuovi libri suggeriti per te su Rebook Market',
            html: `<h3>Ecco le novità basate sulle tue ricerche ISBN e categorie:</h3><ul>${itemsHtml}</ul>`,
        });
    }
});
//# sourceMappingURL=index.js.map