import os
import logging

logger = logging.getLogger(__name__)


def send_price_alert(to_email: str, query: str, target_price: float, current_price: float, source: str, link: str, ai_reasoning: str = "") -> bool:
    api_key = os.getenv("RESEND_API_KEY", "").strip()
    from_email = os.getenv("RESEND_FROM_EMAIL", "alerts@bestshopping.app").strip()

    if not api_key:
        logger.warning("RESEND_API_KEY not set — skipping email alert")
        return False

    try:
        import resend
        resend.api_key = api_key

        currency_symbol = "₹" if current_price > 1000 else "$"

        html = f"""
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
            <h2 style="color: #2563eb;">🔔 Price Alert Triggered!</h2>
            <p style="color: #374151; font-size: 16px;">
                Good news! The price for <strong>{query}</strong> has dropped to your target.
            </p>
            <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <p style="margin: 0; color: #166534;">
                    <strong>Product:</strong> {query}<br/>
                    <strong>Store:</strong> {source}<br/>
                    <strong>Your target:</strong> {currency_symbol}{target_price:,.2f}<br/>
                    <strong>Current price:</strong> <span style="color: #16a34a; font-size: 20px; font-weight: bold;">{currency_symbol}{current_price:,.2f}</span>
                </p>
            </div>
            {"<a href='" + link + "' style='display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;'>View Deal →</a>" if link else ""}
            {f'<div style="background: #f5f3ff; border: 1px solid #c4b5fd; border-radius: 12px; padding: 16px; margin: 16px 0;"><p style="margin: 0; color: #5b21b6; font-size: 14px;">🤖 <strong>AI Analysis:</strong> {ai_reasoning}</p></div>' if ai_reasoning else ""}
            <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">
                You set this alert on Best Shopping. Prices may vary — always verify on the retailer's site.
            </p>
        </div>
        """

        resend.Emails.send({
            "from": f"Best Shopping <{from_email}>",
            "to": [to_email],
            "subject": f"🔔 Price Drop Alert: {query}",
            "html": html,
        })
        logger.info(f"Price alert email sent to {to_email} for '{query}'")
        return True

    except Exception as e:
        logger.error(f"Failed to send alert email: {e}")
        return False
