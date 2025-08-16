export const orderStatusUpdateEmailTemplate = async ({
	customerName,
	orderId,
	orderStatus,
	orderItems,
	totalAmount,
	orderUrl,
	orderDate,
}) => {
	// Status mapping to Dutch
	const statusMapping = {
		pending: "In Afwachting",
		processing: "In Behandeling",
		shipped: "Verzonden",
		"ready-for-shipping": "Klaar voor Verzending",
		delivered: "Geleverd",
		resend: "Opnieuw Verzenden",
		cancelled: "Geannuleerd",
	};

	const getStatusColor = (status) => {
		const colors = {
			pending: "#8b5cf6",
			processing: "#06b6d4",
			shipped: "#f59e0b",
			"ready-for-shipping": "#10b981",
			delivered: "#22c55e",
			resend: "#ef4444",
			cancelled: "#6b7280",
		};
		return colors[status] || "#06b6d4";
	};

	const getStatusMessage = (status) => {
		const messages = {
			pending: "We hebben uw bestelling ontvangen en bereiden deze voor.",
			processing: "Uw medicijnen worden zorgvuldig samengesteld.",
			shipped: "Uw pakket is onderweg! Verwacht het binnenkort.",
			"ready-for-shipping": "Alles is klaar - we verzenden vandaag nog.",
			delivered: "Gefeliciteerd! Uw bestelling is aangekomen.",
			resend: "We sturen uw bestelling opnieuw - excuses voor het ongemak.",
			cancelled: "Uw bestelling is geannuleerd - we helpen u graag verder.",
		};
		return messages[status] || "Er is een update voor uw bestelling.";
	};

	return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Update: Bestelling ${orderId}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Source+Sans+Pro:wght@300;400;600;700&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Source Sans Pro', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #2d3748;
      line-height: 1.7;
    }
    
    .email-wrapper {
      padding: 20px;
      min-height: 100vh;
    }
    
    .email-container {
      max-width: 650px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0,0,0,0.15);
      position: relative;
    }
    
    .email-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: linear-gradient(90deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #feca57);
    }
    
    .header-section {
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
      color: white;
      padding: 0;
      position: relative;
      overflow: hidden;
    }
    
    .header-pattern {
      position: absolute;
      top: 0;
      right: 0;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 2px, transparent 2px);
      background-size: 20px 20px;
      opacity: 0.3;
    }
    
    .header-content {
      padding: 40px 30px;
      position: relative;
      z-index: 2;
    }
    
    .brand-section {
      display: flex;
      align-items: center;
      margin-bottom: 25px;
    }
    
    .brand-icon {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Playfair Display', serif;
      font-size: 24px;
      font-weight: 700;
      color: white;
      margin-right: 20px;
      transform: rotate(-5deg);
    }
    
    .brand-text {
      flex: 1;
    }
    
    .brand-name {
      font-family: 'Playfair Display', serif;
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 5px;
    }
    
    .brand-tagline {
      font-size: 14px;
      opacity: 0.8;
      font-weight: 300;
    }
    
    .header-title {
      font-family: 'Playfair Display', serif;
      font-size: 22px;
      font-weight: 600;
      text-align: center;
      opacity: 0.9;
    }
    
    .main-content {
      padding: 0;
    }
    
    .greeting-section {
      background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
      padding: 35px 30px;
      border-bottom: 3px solid #e2e8f0;
    }
    
    .greeting {
      font-size: 18px;
      color: #2d3748;
      margin-bottom: 15px;
      font-weight: 600;
    }
    
    .intro-text {
      font-size: 16px;
      color: #4a5568;
      font-weight: 300;
    }
    
    .status-showcase {
      padding: 40px 30px;
      background: white;
      position: relative;
    }
    
    .status-card {
      background: linear-gradient(135deg, ${getStatusColor(orderStatus)}15 0%, ${getStatusColor(orderStatus)}08 100%);
      border: 2px solid ${getStatusColor(orderStatus)}40;
      border-radius: 20px;
      padding: 30px;
      position: relative;
      overflow: hidden;
    }
    
    .status-card::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 100%;
      height: 100%;
      background: radial-gradient(circle, ${getStatusColor(orderStatus)}20 0%, transparent 70%);
      transform: rotate(45deg);
    }
    
    .status-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
      position: relative;
      z-index: 2;
    }
    
    .order-info {
      flex: 1;
    }
    
    .order-number {
      font-family: 'Playfair Display', serif;
      font-size: 24px;
      font-weight: 700;
      color: #2d3748;
      margin-bottom: 8px;
    }
    
    .order-date {
      font-size: 14px;
      color: #718096;
      font-weight: 400;
    }
    
    .status-badge {
      background: ${getStatusColor(orderStatus)};
      color: white;
      padding: 12px 20px;
      border-radius: 25px;
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: 0 8px 25px ${getStatusColor(orderStatus)}40;
      position: relative;
      z-index: 2;
    }
    
    .status-message {
      background: white;
      border-radius: 15px;
      padding: 25px;
      margin-top: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      position: relative;
      z-index: 2;
    }
    
    .status-message h3 {
      font-family: 'Playfair Display', serif;
      font-size: 18px;
      color: #2d3748;
      margin-bottom: 10px;
      font-weight: 600;
    }
    
    .status-message p {
      font-size: 16px;
      color: #4a5568;
      font-weight: 400;
    }
    
    .items-section {
      padding: 40px 30px;
      background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
    }
    
    .items-title {
      font-family: 'Playfair Display', serif;
      font-size: 22px;
      color: #2d3748;
      margin-bottom: 25px;
      font-weight: 600;
      text-align: center;
      position: relative;
    }
    
    .items-title::after {
      content: '';
      position: absolute;
      bottom: -8px;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 3px;
      background: linear-gradient(90deg, #667eea, #764ba2);
      border-radius: 2px;
    }
    
    .items-grid {
      display: grid;
      gap: 15px;
    }
    
    .item-card {
      background: white;
      border-radius: 15px;
      padding: 20px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: transform 0.2s ease;
    }
    
    .item-card:hover {
      transform: translateY(-2px);
    }
    
    .item-details h4 {
      font-size: 16px;
      font-weight: 600;
      color: #2d3748;
      margin-bottom: 5px;
    }
    
    .item-details p {
      font-size: 14px;
      color: #718096;
    }
    
    .item-price {
      font-size: 18px;
      font-weight: 700;
      color: #667eea;
    }
    
    .total-section {
      padding: 40px 30px;
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
      color: white;
      text-align: center;
    }
    
    .total-label {
      font-size: 16px;
      opacity: 0.8;
      margin-bottom: 10px;
      font-weight: 300;
    }
    
    .total-amount {
      font-family: 'Playfair Display', serif;
      font-size: 36px;
      font-weight: 700;
      margin-bottom: 20px;
    }
    
    .cta-section {
      padding: 40px 30px;
      text-align: center;
      background: white;
    }
    
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 18px 40px;
      border-radius: 30px;
      text-decoration: none;
      font-size: 16px;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .cta-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 15px 40px rgba(102, 126, 234, 0.6);
    }
    
    .support-section {
      padding: 35px 30px;
      background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
      text-align: center;
    }
    
    .support-title {
      font-family: 'Playfair Display', serif;
      font-size: 20px;
      color: #2d3748;
      margin-bottom: 15px;
      font-weight: 600;
    }
    
    .support-text {
      font-size: 14px;
      color: #4a5568;
      margin-bottom: 10px;
    }
    
    .support-email {
      font-size: 16px;
      color: #667eea;
      font-weight: 600;
    }
    
    .closing-section {
      padding: 35px 30px;
      background: white;
      border-top: 1px solid #e2e8f0;
    }
    
    .closing-text {
      font-size: 16px;
      color: #4a5568;
      margin-bottom: 15px;
      font-weight: 400;
    }
    
    .signature {
      font-family: 'Playfair Display', serif;
      font-size: 18px;
      color: #667eea;
      font-weight: 600;
    }
    
    .footer {
      background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    
    .footer-brand {
      font-family: 'Playfair Display', serif;
      font-size: 20px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    
    .footer-tagline {
      font-size: 14px;
      opacity: 0.8;
      margin-bottom: 25px;
      font-weight: 300;
    }
    
    .footer-links {
      display: flex;
      justify-content: center;
      gap: 25px;
      margin-bottom: 25px;
      flex-wrap: wrap;
    }
    
    .footer-links a {
      color: white;
      text-decoration: none;
      font-size: 14px;
      font-weight: 400;
      opacity: 0.8;
      transition: opacity 0.2s ease;
    }
    
    .footer-links a:hover {
      opacity: 1;
    }
    
    .footer-contact {
      font-size: 14px;
      opacity: 0.7;
      margin-bottom: 20px;
    }
    
    .footer-copyright {
      font-size: 12px;
      opacity: 0.6;
      margin-bottom: 20px;
    }
    
    .unsubscribe {
      padding-top: 20px;
      border-top: 1px solid rgba(255,255,255,0.2);
    }
    
    .unsubscribe p {
      font-size: 12px;
      opacity: 0.6;
      margin-bottom: 5px;
    }
    
    .unsubscribe a {
      color: white;
      opacity: 0.6;
      text-decoration: underline;
    }
    
    @media (max-width: 600px) {
      .email-wrapper {
        padding: 10px;
      }
      
      .header-content {
        padding: 30px 20px;
      }
      
      .brand-section {
        flex-direction: column;
        text-align: center;
      }
      
      .brand-icon {
        margin-right: 0;
        margin-bottom: 15px;
      }
      
      .greeting-section,
      .status-showcase,
      .items-section,
      .total-section,
      .cta-section,
      .support-section,
      .closing-section,
      .footer {
        padding-left: 20px;
        padding-right: 20px;
      }
      
      .status-header {
        flex-direction: column;
        gap: 15px;
      }
      
      .status-badge {
        align-self: flex-start;
      }
      
      .footer-links {
        flex-direction: column;
        gap: 15px;
      }
      
      .total-amount {
        font-size: 28px;
      }
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <!-- Header -->
      <div class="header-section">
        <div class="header-pattern"></div>
        <div class="header-content">
          <div class="brand-section">
            <div class="brand-icon">ZR</div>
            <div class="brand-text">
              <div class="brand-name">ZonderRecept</div>
              <div class="brand-tagline">Uw vertrouwde partner</div>
            </div>
          </div>
          <div class="header-title">Bestelling Status Update</div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="main-content">
        <!-- Greeting -->
        <div class="greeting-section">
          <div class="greeting">Hallo ${customerName || "gewaardeerde klant"},</div>
          <div class="intro-text">
            Er is nieuws over uw bestelling! We houden u graag op de hoogte van elke stap in het proces.
          </div>
        </div>

        <!-- Status Showcase -->
        <div class="status-showcase">
          <div class="status-card">
            <div class="status-header">
              <div class="order-info">
                <div class="order-number">Bestelling #${orderId}</div>
                <div class="order-date">
                  ${
										orderDate
											? new Date(orderDate).toLocaleDateString("nl-NL", {
													weekday: "long",
													year: "numeric",
													month: "long",
													day: "numeric",
												})
											: "Datum niet beschikbaar"
									}
                </div>
              </div>
              <div class="status-badge">
                ${statusMapping[orderStatus] || orderStatus}
              </div>
            </div>
            <div class="status-message">
              <h3>Wat betekent dit?</h3>
              <p>${getStatusMessage(orderStatus)}</p>
            </div>
          </div>
        </div>

        ${
					orderItems && orderItems.length > 0
						? `
        <!-- Items Section -->
        <div class="items-section">
          <div class="items-title">Uw Bestelling</div>
          <div class="items-grid">
            ${orderItems
							.map(
								(item) => `
            <div class="item-card">
              <div class="item-details">
                <h4>${item.productName || item.name || "Product"}</h4>
                <p>Aantal: ${item.quantity || 1}</p>
              </div>
              <div class="item-price">€${(item.price * (item.quantity || 1)).toFixed(2)}</div>
            </div>
            `
							)
							.join("")}
          </div>
        </div>
        `
						: ""
				}

        ${
					totalAmount
						? `
        <!-- Total Section -->
        <div class="total-section">
          <div class="total-label">Totaal Bedrag</div>
          <div class="total-amount">€${Number.parseFloat(totalAmount).toFixed(2)}</div>
        </div>
        `
						: ""
				}

        <!-- CTA Section -->
        <div class="cta-section">
          <a href="${orderUrl}" class="cta-button">Bekijk Volledige Details</a>
        </div>

        <!-- Support Section -->
        <div class="support-section">
          <div class="support-title">Hulp Nodig?</div>
          <div class="support-text">Ons team staat klaar om u te helpen</div>
          <div class="support-email">info@zonderrecept.net</div>
        </div>

        <!-- Closing -->
        <div class="closing-section">
          <div class="closing-text">
            Bedankt voor uw vertrouwen in ZonderRecept. We zorgen ervoor dat alles perfect verloopt.
          </div>
          <div class="signature">Het ZonderRecept Team</div>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <div class="footer-brand">ZonderRecept</div>
        <div class="footer-tagline">Discrete zorg, betrouwbare service</div>
        
        <div class="footer-links">
          <a href="https://zonderrecept.net">Website</a>
          <a href="https://zonderrecept.net/contact">Contact</a>
          <a href="https://zonderrecept.net/privacy">Privacy</a>
          <a href="https://zonderrecept.net/help">Help</a>
        </div>
        
        <div class="footer-contact">
          info@zonderrecept.net | zonderrecept.net
        </div>
        
        <div class="footer-copyright">
          © ${new Date().getFullYear()} ZonderRecept - Alle rechten voorbehouden
        </div>
        
        <div class="unsubscribe">
          <p>U ontvangt deze update omdat uw bestelling status is gewijzigd.</p>
          <p>
            <a href="https://zonderrecept.net/unsubscribe?order=${orderId}">
              Geen status updates meer ontvangen
            </a>
          </p>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
};
