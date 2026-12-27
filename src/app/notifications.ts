export type NotificationType =
    | "info"
    | "success"
    | "warning"
    | "error";

export interface GameNotification {
    id: number;
    message: string;
    type: NotificationType;
    createdAt: number;
}

type NotificationListener = () => void;

let notifications: GameNotification[] = [];
let nextNotificationId = 1;

const listeners = new Set<NotificationListener>();

function notifyListeners(): void {
    for (const listener of listeners) {
        listener();
    }
}

export function subscribeNotifications(
    listener: NotificationListener,
): () => void {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

export function addNotification(
    message: string,
    type: NotificationType = "info",
): void {
    if (!message.trim()) {
        return;
    }

    const id = nextNotificationId++;

    notifications = [
        ...notifications,
        {
            id,
            message,
            type,
            createdAt: Date.now(),
        },
    ];

    notifyListeners();

    setTimeout(() => {
        removeNotification(id);
    }, 4000);
}

export function getNotifications(): readonly GameNotification[] {
    return notifications;
}

export function removeNotification(id: number): void {
    const previousLength = notifications.length;

    notifications = notifications.filter(
        (notification) => notification.id !== id,
    );

    if (notifications.length !== previousLength) {
        notifyListeners();
    }
}

export function clearNotifications(): void {
    notifications = [];
    notifyListeners();
}