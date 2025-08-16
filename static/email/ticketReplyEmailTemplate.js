export const ticketReplyEmailTemplate = ({
	customerName,
	ticketSubject,
	ticketId,
	replyMessage,
	ticketUrl,
}) => {
	return `
    <!DOCTYPE html>
    <html lang="nl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Ticket Antwoord - Benzobestellen</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                background-color: #f4f4f4;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                border-radius: 10px;
                overflow: hidden;
                box-shadow: 0 0 20px rgba(0,0,0,0.1);
            }
            .header {
                background: #009689;
                color: white;
                padding: 30px;
                text-align: center;
            }
            .header h1 {
                font-size: 28px;
                margin-bottom: 10px;
                font-weight: 600;
            }
            .header p {
                font-size: 16px;
                opacity: 0.9;
            }
            .content {
                padding: 40px 30px;
            }
            .greeting {
                font-size: 18px;
                margin-bottom: 20px;
                color: #2c3e50;
            }
            .ticket-info {
                background-color: #f8f9fa;
                border-left: 4px solid #009689;
                padding: 20px;
                margin: 20px 0;
                border-radius: 5px;
            }
            .ticket-info h3 {
                color: #2c3e50;
                margin-bottom: 10px;
                font-size: 16px;
            }
            .ticket-info p {
                color: #6c757d;
                margin-bottom: 5px;
            }
            .reply-section {
                background-color: #e8f4fd;
                border: 1px solid #b8daff;
                border-radius: 8px;
                padding: 20px;
                margin: 25px 0;
            }
            .reply-section h3 {
                color: #009689;
                margin-bottom: 15px;
                font-size: 18px;
                display: flex;
                align-items: center;
            }
            .reply-section h3::before {
                content: "💬";
                margin-right: 10px;
                font-size: 20px;
            }
            .reply-message {
                background-color: white;
                padding: 15px;
                border-radius: 5px;
                border-left: 3px solid #009689;
                font-size: 15px;
                line-height: 1.6;
                color: #2c3e50;
                white-space: pre-wrap;
            }
            .cta-section {
                text-align: center;
                margin: 30px 0;
            }
            .cta-button {
                display: inline-block;
                background: #009689;
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 50px;
                font-weight: 600;
                font-size: 16px;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(0, 150, 137, 0.3);
            }
            .cta-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(0, 150, 137, 0.4);
                background: #00796b;
            }
            .info-text {
                color: #6c757d;
                font-size: 14px;
                margin: 20px 0;
                text-align: center;
            }
            .footer {
                background-color: #2c3e50;
                color: white;
                padding: 30px;
                text-align: center;
            }
            .footer h3 {
                margin-bottom: 15px;
                font-size: 20px;
            }
            .footer p {
                margin-bottom: 10px;
                opacity: 0.8;
            }
            .social-links {
                margin-top: 20px;
            }
            .social-links a {
                color: white;
                text-decoration: none;
                margin: 0 10px;
                font-size: 14px;
            }
            .unsubscribe-section {
                margin-top: 25px;
                padding-top: 20px;
                border-top: 1px solid #495057;
            }
            .unsubscribe-link {
                color: #ffc107;
                text-decoration: none;
                font-size: 13px;
                font-weight: 500;
            }
            .unsubscribe-link:hover {
                color: #ffed4e;
                text-decoration: underline;
            }
            .divider {
                height: 2px;
                background: #009689;
                margin: 20px 0;
                border-radius: 1px;
            }
            @media (max-width: 600px) {
                .container {
                    margin: 10px;
                    border-radius: 5px;
                }
                .header, .content, .footer {
                    padding: 20px;
                }
                .cta-button {
                    padding: 12px 25px;
                    font-size: 14px;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎫 Ticket Antwoord</h1>
                <p>We hebben gereageerd op uw support ticket</p>
            </div>
            
            <div class="content">
                <div class="greeting">
                    Hallo ${customerName || "Gewaardeerde Klant"},
                </div>
                
                <p>Goed nieuws! Ons support team heeft gereageerd op uw ticket. Hier zijn de details:</p>
                
                <div class="ticket-info">
                    <h3>📋 Ticket Informatie</h3>
                    <p><strong>Ticket ID:</strong> #${ticketId}</p>
                    <p><strong>Onderwerp:</strong> ${ticketSubject}</p>
                    <p><strong>Status:</strong> In Behandeling</p>
                </div>
                
                <div class="reply-section">
                    <h3>Het supportteam</h3>
                    <div class="reply-message">${replyMessage}</div>
                </div>
                
                <div class="divider"></div>
                
                <div class="cta-section">
                    <a href="${ticketUrl}" class="cta-button">
                        🔍 Bekijk Volledig Ticket
                    </a>
                </div>
                
                <div class="info-text">
                    <p>U kunt het volledige gesprek bekijken en aanvullende opmerkingen toevoegen door op de bovenstaande knop te klikken.</p>
                    <p>Als u nog vragen heeft, kunt u gerust reageren op dit ticket.</p>
                </div>
            </div>
            
            <div class="footer">
                <h3>Benzobestellen Support</h3>
                <p>📧 Email: support@benzobestellen.com</p>
                <p>🌐 Website: www.benzobestellen.com</p>
                
                <div class="social-links">
                    <a href="https://benzobestellen.com/faq">Veelgestelde Vragen</a> |
                    <a href="https://benzobestellen.com/over-ons">Over-ons</a> |
                    <a href="https://benzobestellen.com/contact">Contact</a>
                </div>
                
                <div class="unsubscribe-section">
                    <p style="font-size: 12px; opacity: 0.7; margin-bottom: 10px;">
                        Deze email is verzonden omdat u een actief support ticket bij ons heeft.
                    </p>
                    <a href="https://benzobestellen.com/unsubscribe" class="unsubscribe-link">
                        📧 Uitschrijven van email notificaties
                    </a>
                </div>
                
                <div style="margin-top: 15px; font-size: 12px; opacity: 0.7;">
                    <p>© 2025 Benzobestellen. Alle rechten voorbehouden.</p>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;
};
