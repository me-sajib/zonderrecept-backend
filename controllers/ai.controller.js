import { TicketModel } from "../models/ticket.model.js";
import winston from "winston";

// Professional AI responses for common questions (Dutch focused)
const AI_RESPONSES = {
	// Greeting patterns
	greeting: {
		patterns: [
			"hallo",
			"hoi",
			"hey",
			"goedemorgen",
			"goedemiddag",
			"goedenavond",
			"hello",
			"hi",
		],
		responses: [
			"👋 Hallo! Welkom bij onze support chat. Ik ben hier om je te helpen met al je vragen. Waarmee kan ik je van dienst zijn?",
			"🌟 Hoi daar! Fijn dat je contact met ons opneemt. Hoe kan ik je vandaag het beste helpen?",
			"✨ Welkom! Ik sta klaar om je te assisteren met je vragen over onze producten en services. Wat kan ik voor je doen?",
		],
	},

	// Order related questions
	order: {
		patterns: [
			"bestelling",
			"order",
			"waar is mijn bestelling",
			"track",
			"volgen",
			"levering",
			"verzending",
			"pakket",
			"status",
			"bestelnummer",
		],
		responses: [
			"📦 **Bestelling volgen:**\n\n✅ Log in op je account\n✅ Ga naar 'Mijn Bestellingen'\n✅ Bekijk real-time status updates\n✅ Ontvang automatische meldingen\n\n💡 Heb je je bestelnummer bij de hand? Dan kan ik je nog sneller helpen!",
			"🔍 **Je bestelling vinden:**\n\n1️⃣ Inloggen op je account\n2️⃣ Klik op 'Bestelgeschiedenis'\n3️⃣ Zoek op bestelnummer of datum\n\n📧 Controleer ook je e-mail voor trackinglinks. Heb je direct hulp nodig? Deel je bestelnummer met me!",
			"📋 **Bestelling status checken:**\n\n• **Verwerkt**: Bestelling is ontvangen\n• **Ingepakt**: Klaar voor verzending\n• **Onderweg**: Pakket is verzonden\n• **Bezorgd**: Succesvol afgeleverd\n\n🚀 Voor directe hulp: deel je bestelnummer!",
		],
	},

	// Payment questions
	payment: {
		patterns: [
			"betaling",
			"betalen",
			"creditcard",
			"paypal",
			"ideal",
			"bancontact",
			"payment",
			"kosten",
			"prijs",
		],
		responses: [
			"💳 **Veilige betaalmethoden:**\n\n✅ iDEAL (meest populair)\n✅ PayPal (wereldwijd)\n✅ Creditcards (Visa, Mastercard)\n✅ Bancontact (België)\n\n🔒 **100% veilig** via SSL-encryptie\n💰 **Geen extra kosten** voor standaard betaling",
			"🏦 **Betalingsproblemen oplossen:**\n\n1️⃣ Controleer je e-mail voor bevestiging\n2️⃣ Check je bankrekening voor afschrijving\n3️⃣ Kijk in spam/ongewenste e-mail\n\n❌ Geen bevestiging ontvangen? Dan is de betaling mogelijk mislukt. Ik help je graag verder!",
			"💰 **Betaling & Kosten:**\n\n• **Gratis verzending** vanaf €50\n• **Geen verborgen kosten**\n• **Directe bevestiging** na betaling\n• **Geld-terug-garantie**\n\n🎯 Totale kosten zie je altijd voor het afrekenen!",
		],
	},

	// Product questions
	product: {
		patterns: [
			"product",
			"medicijn",
			"medicatie",
			"dosering",
			"bijwerkingen",
			"recept",
			"voorschrift",
			"pillen",
			"tabletten",
			"werking",
		],
		responses: [
			"💊 **Productinformatie & Veiligheid:**\n\n⚠️ **Belangrijk**: Vertel ons hoe we u kunnen helpen. Wat wilt u graag weten over medicatie?\n\n📋 **Wat we wel kunnen helpen:**\n• Productbeschrijvingen\n• Verpakkingsinformatie\n• Beschikbaarheid\n• Prijzen en aanbiedingen\n\n🩺 **Voor dosering en bijwerkingen**: Neem contact op met je zorgverlener",
			"🏥 **Medische Begeleiding:**\n\n✅ Al onze producten vereisen zorgvuldige overweging\n✅ Lees altijd de bijsluiter\n✅ Raadpleeg bij twijfel een professional\n\n📞 **Medische vragen?** Bel je huisarts of apotheker\n💬 **Bestelvragen?** Daar help ik je graag mee!",
			"📚 **Product Ondersteuning:**\n\n🔍 **Vind productinfo op:**\n• Onze productpagina's\n• Officiële bijsluiters\n• Fabrikant websites\n\n⚕️ **Voor medisch advies**: Altijd eerst je zorgverlener\n🛒 **Voor bestellingen**: Ik sta voor je klaar!",
		],
	},

	// Account questions
	account: {
		patterns: [
			"account",
			"inloggen",
			"login",
			"wachtwoord",
			"registreren",
			"profiel",
			"wachtwoord vergeten",
			"aanmelden",
			"gebruikersnaam",
		],
		responses: [
			"👤 **Account Hulp:**\n\n🔑 **Wachtwoord vergeten?**\n1️⃣ Ga naar de inlogpagina\n2️⃣ Klik 'Wachtwoord vergeten'\n3️⃣ Vul je e-mailadres in\n4️⃣ Check je inbox (ook spam)\n\n📧 **Nog steeds problemen?** Ons team helpt je direct!",
			"⚙️ **Account Instellingen:**\n\n✏️ **Gegevens wijzigen:**\n• Log in op je account\n• Ga naar 'Account Instellingen'\n• Update je persoonlijke info\n• Sla wijzigingen op\n\n🔒 **Privacy gegarandeerd** - je gegevens zijn veilig bij ons!",
			"🆕 **Nieuw Account Aanmaken:**\n\n📝 **Snel registreren:**\n• Klik op 'Registreren'\n• Vul je gegevens in\n• Bevestig je e-mailadres\n• Start direct met bestellen!\n\n🎁 **Voordelen**: Sneller bestellen, orderhistorie, exclusieve aanbiedingen",
		],
	},

	// Shipping questions
	shipping: {
		patterns: [
			"verzendtijd",
			"levertijd",
			"hoe lang",
			"wanneer",
			"shipping",
			"delivery",
			"bezorging",
			"post",
			"postnl",
			"dhl",
		],
		responses: [
			"🚚 **Bezorgtijden & Verzending:**\n\n🇳🇱 **Nederland**: 1-2 werkdagen\n🇪🇺 **Europa**: 3-5 werkdagen\n🌍 **Wereldwijd**: 5-10 werkdagen\n\n📦 **Gratis verzending** vanaf €50\n⚡ **Express opties** beschikbaar\n📱 **Track & Trace** altijd inbegrepen",
			"📅 **Wanneer ontvang ik mijn pakket?**\n\n⏰ **Besteld voor 16:00** = zelfde dag verzonden\n📦 **Tracking info** krijg je per e-mail\n🏠 **Thuisbezorging** of **PostNL punt**\n\n🎯 **Exacte levertijd** zie je bij het afrekenen!",
			"🌟 **Verzendopties:**\n\n📮 **Standaard**: €3,95 (gratis vanaf €50)\n⚡ **Express**: €7,95 (volgende dag)\n🏪 **Afhaalpunt**: €2,95\n\n✅ **Altijd verzekerd verzonden**\n📞 **Problemen?** Direct contact met bezorgdienst!",
		],
	},

	// Return/refund questions
	returns: {
		patterns: [
			"retour",
			"terugbetaling",
			"annuleren",
			"ruilen",
			"return",
			"refund",
			"cancel",
			"teruggeven",
			"geld terug",
			"niet tevreden",
		],
		responses: [
			"↩️ **Retour & Terugbetaling:**\n\n⚠️ **Farmaceutische producten** hebben speciale retourregels voor veiligheid\n\n📞 **Retour aanvragen:**\n1️⃣ Neem contact op met ons team\n2️⃣ Vermeld je bestelnummer\n3️⃣ Leg de situatie uit\n4️⃣ Wij begeleiden je door het proces\n\n💰 **Geld terug** volgens onze voorwaarden",
			"🔄 **Retourbeleid:**\n\n✅ **14 dagen bedenktijd** (waar mogelijk)\n✅ **Ongebruikte producten**\n✅ **Originele verpakking**\n\n⚕️ **Medische producten**: Speciale regels voor veiligheid\n📋 **Altijd eerst contact** voor retourinstructies",
			"💡 **Niet tevreden?**\n\n🤝 **Wij helpen je graag:**\n• Productadvies\n• Alternatieve oplossingen\n• Retourmogelijkheden\n• Compensatie waar mogelijk\n\n📞 **Direct contact** voor de beste service!",
		],
	},

	// Contact/support questions
	contact: {
		patterns: [
			"contact",
			"support",
			"hulp",
			"telefoon",
			"email",
			"klantenservice",
			"help",
			"ondersteuning",
			"bellen",
		],
		responses: [
			"📞 **Contact & Ondersteuning:**\n\n💬 **Live Chat**: Hier (snelste optie!)\n📧 **E-mail**: contact@benzobestellen.com\n📝 **Contactformulier**: Via onze website\n\n⏰ **Openingstijden**: Ma-Vr 9:00-17:00\n🚀 **Gemiddelde reactietijd**: < 2 uur",
			"🎯 **Hoe kunnen we helpen?**\n\n✅ **Directe hulp**: Via deze chat\n✅ **Complexe vragen**: E-mail support\n✅ **Urgente zaken**: Prioriteit behandeling\n\n👥 **Ons team staat voor je klaar** met persoonlijke service!",
			"🌟 **Klantenservice:**\n\n🏆 **Waarom klanten ons waarderen:**\n• Snelle reactietijden\n• Persoonlijke aandacht\n• Vakkundige medewerkers\n• Oplossingsgerichte aanpak\n\n💪 **We gaan voor 100% tevredenheid!**",
		],
	},

	// Pricing questions
	pricing: {
		patterns: [
			"prijs",
			"kosten",
			"duur",
			"goedkoop",
			"korting",
			"price",
			"cost",
			"discount",
			"aanbieding",
			"actie",
		],
		responses: [
			"💰 **Prijzen & Aanbiedingen:**\n\n🏷️ **Concurrerende prijzen** inclusief alle kosten\n🎁 **Bulk kortingen** bij grotere aantallen\n💳 **Geen verborgen kosten**\n🚚 **Gratis verzending** vanaf €50\n\n📊 **Actuele prijzen** altijd op productpagina's",
			"🎯 **Kosten Overzicht:**\n\n💊 **Productprijs**: Zie productpagina\n📦 **Verzendkosten**: €3,95 (gratis vanaf €50)\n💳 **Betaalkosten**: Gratis voor iDEAL\n\n💡 **Totaalprijs** zie je voor het afrekenen!",
			"🔥 **Bespaartips:**\n\n📦 **Bestellen vanaf €50**: Gratis verzending\n🛒 **Bulk aankopen**: Automatische kortingen\n📧 **Nieuwsbrief**: Exclusieve aanbiedingen\n🎁 **Loyaliteitsprogramma**: Extra voordelen\n\n💸 **Meer bestellen = meer besparen!**",
		],
	},

	// Thanks/goodbye
	thanks: {
		patterns: [
			"bedankt",
			"dank je",
			"thanks",
			"doei",
			"tot ziens",
			"bye",
			"goodbye",
			"dag",
		],
		responses: [
			"🙏 **Graag gedaan!**\n\nHet was een plezier om je te helpen. Heb je nog andere vragen? Ik ben er altijd voor je!\n\n✨ **Fijne dag verder** en tot de volgende keer! 😊",
			"😊 **Blij dat ik kon helpen!**\n\nVoel je vrij om terug te komen wanneer je maar wilt. Ons team staat altijd voor je klaar!\n\n🌟 **Bedankt voor je vertrouwen** in onze service!",
			"👋 **Tot ziens!**\n\nBedankt dat je voor ons hebt gekozen. Voor verdere vragen ben ik er altijd!\n\n💫 **Veel succes** en hopelijk tot snel weer!",
		],
	},
};

// Complex question indicators that should be escalated (Dutch focused)
const COMPLEX_INDICATORS = [
	"urgent",
	"spoedeisend",
	"noodgeval",
	"ernstig",
	"probleem",
	"klacht",
	"fout",
	"kapot",
	"werkt niet",
	"emergency",
	"serious",
	"problem",
	"issue",
	"complaint",
	"wrong",
	"error",
	"broken",
	"not working",
	"medisch advies",
	"dokter",
	"arts",
	"recept hulp",
	"bijwerking",
	"allergisch",
	"reactie",
	"medical advice",
	"doctor",
	"prescription help",
	"side effect",
	"allergic",
	"reaction",
	"ziek",
	"pijn",
	"gevaarlijk",
	"slecht",
	"advocaat",
	"juridisch",
	"rechtszaak",
	"aansprakelijk",
];

// Function to analyze message and generate AI response
export const generateAIResponse = (message) => {
	const lowerMessage = message.toLowerCase();

	// Check for complex indicators first
	const isComplex = COMPLEX_INDICATORS.some((indicator) =>
		lowerMessage.includes(indicator)
	);

	if (isComplex) {
		const escalationMessages = [
			"🚨 **Complexe Vraag Gedetecteerd**\n\nIk begrijp dat dit een belangrijke kwestie is die specialistische aandacht vereist. Onze expert medewerkers zijn nu bezig met je vraag.\n\n⏱️ **Verwachte reactietijd**: 2-5 minuten\n👨‍💼 **Specialist wordt ingeschakeld**\n\n🙏 Even geduld alsjeblieft, we zorgen voor de beste hulp!",
			"🎯 **Doorverwijzing naar Expert**\n\nDeze vraag verdient de aandacht van onze gespecialiseerde support medewerkers. Ze hebben meer ervaring met dit type situaties.\n\n✅ **Je vraag is doorgestuurd**\n⚡ **Prioriteit behandeling**\n📞 **Persoonlijke follow-up**\n\nEen expert neemt binnenkort contact met je op!",
			"🔄 **Escalatie naar Support Team**\n\nIk zie dat dit een gespecialiseerde vraag is. Onze ervaren support specialisten kunnen je veel beter helpen dan ik.\n\n🏆 **Waarom onze experts:**\n• Jaren ervaring\n• Diepgaande productkennis\n• Persoonlijke aanpak\n\n⏰ Ze reageren binnen enkele minuten!",
		];
		return {
			isAI: true,
			message:
				escalationMessages[
					Math.floor(Math.random() * escalationMessages.length)
				],
			needsHuman: true,
		};
	}

	// Try to match patterns for automated responses
	for (const [category, data] of Object.entries(AI_RESPONSES)) {
		const matchedPattern = data.patterns.find((pattern) =>
			lowerMessage.includes(pattern)
		);
		if (matchedPattern) {
			const randomResponse =
				data.responses[Math.floor(Math.random() * data.responses.length)];
			return {
				isAI: true,
				message: randomResponse,
				needsHuman: false,
				category: category,
			};
		}
	}

	// Default response for unmatched questions (Dutch)
	const defaultResponses = [
		"🤔 **Interessante Vraag!**\n\nIk wil ervoor zorgen dat je de meest accurate en complete informatie krijgt. Daarom schakel ik je door naar onze support specialisten.\n\n👨‍💼 **Onze experts kunnen:**\n• Gedetailleerde uitleg geven\n• Persoonlijk advies bieden\n• Directe oplossingen aandragen\n\n⏰ **Reactietijd**: Binnen 3 minuten!",
		"💡 **Goede Vraag voor Onze Experts!**\n\nDit is precies het type vraag waar onze ervaren support medewerkers uitblinken in. Ze hebben de diepgaande kennis om je optimaal te helpen.\n\n🎯 **Wat je kunt verwachten:**\n• Persoonlijke aandacht\n• Uitgebreide uitleg\n• Praktische oplossingen\n\nZe nemen zo contact met je op!",
		"🚀 **Doorverwijzing naar Specialist**\n\nVoor deze vraag wil ik je de beste service bieden. Onze support team heeft de expertise om je vraag volledig te beantwoorden.\n\n✨ **Voordelen van onze experts:**\n• Jarenlange ervaring\n• Up-to-date kennis\n• Persoonlijke service\n\n📞 **Direct contact** volgt binnenkort!",
	];

	return {
		isAI: true,
		message:
			defaultResponses[Math.floor(Math.random() * defaultResponses.length)],
		needsHuman: true,
	};
};

// Function to check if admin has recently responded to a ticket
const hasRecentAdminResponse = async (ticketId, timeWindowMinutes = 5) => {
	try {
		const ticket = await TicketModel.findById(ticketId);
		if (!ticket) return false;

		// Check if there are any admin responses in the last X minutes
		const timeWindow = new Date(Date.now() - timeWindowMinutes * 60 * 1000);

		const recentAdminResponse = ticket.responses.find(
			(response) =>
				response.isAdmin &&
				!response.isAI &&
				new Date(response.createdAt) > timeWindow
		);

		return !!recentAdminResponse;
	} catch (error) {
		winston.error(`Error checking recent admin response: ${error.message}`);
		return false;
	}
};

// Updated API endpoint for AI chat response
export const getAIResponse = async (req, res) => {
	try {
		const { message, ticketId, skipAdminCheck = false } = req.body;

		if (!message) {
			return res.status(400).json({
				success: false,
				message: "Message is required",
			});
		}

		// Check if admin has recently responded (unless explicitly skipped)
		if (ticketId && !skipAdminCheck) {
			const hasRecentAdmin = await hasRecentAdminResponse(ticketId, 5); // 5 minutes window
			if (hasRecentAdmin) {
				return res.status(200).json({
					success: true,
					data: {
						isAI: true,
						message: null, // No AI response needed
						needsHuman: false,
						skipResponse: true,
					},
				});
			}
		}

		// Generate AI response
		const aiResponse = generateAIResponse(message);

		// If ticket ID is provided, add AI response to ticket
		if (ticketId && !aiResponse.skipResponse) {
			try {
				const ticket = await TicketModel.findById(ticketId);
				if (ticket) {
					ticket.responses.push({
						message: aiResponse.message,
						isAdmin: true,
						isAI: true,
						needsHuman: aiResponse.needsHuman,
					});
					await ticket.save();
				}
			} catch (ticketError) {
				winston.error(
					`Error updating ticket with AI response: ${ticketError.message}`
				);
			}
		}

		return res.status(200).json({
			success: true,
			data: aiResponse,
		});
	} catch (error) {
		winston.error(`Error generating AI response: ${error.message}`);
		return res.status(500).json({
			success: false,
			message: "Failed to generate AI response",
			error: error.message,
		});
	}
};
