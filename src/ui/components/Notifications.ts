import {
    getNotifications,
} from "../../app/notifications";

export function renderNotifications(): string {
    const notifications = getNotifications();

    if (notifications.length === 0) {
        return "";
    }

    return `
        <div class="notifications-container">
            ${notifications.map((notification) => `
                <div
                    class="notification notification-${notification.type}"
                    data-notification-id="${notification.id}"
                >
                    ${notification.message}
                </div>
            `).join("")}
        </div>
    `;
}