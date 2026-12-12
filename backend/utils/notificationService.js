
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const Notification = require("../models/Notification");
const NotificationPreference = require("../models/NotificationPreference");


// Get notification preferences.
// If the user has not saved preferences yet, use the defaults.
const getPreferences = async (userId) => {
    const preferences = await NotificationPreference.findOne({
        user: userId
    });

    return {
        inAppEnabled: preferences?.inAppEnabled ?? true,
        budgetAlerts: preferences?.budgetAlerts ?? true,
        savingsMilestones: preferences?.savingsMilestones ?? true,
    };
};


// Create an in-app notification.
const createAndSendNotification = async ({
    userId,
    title,
    message,
    type,
    dedupeKey,
}) => {
    const preferences = await getPreferences(userId);

    if (!preferences.inAppEnabled) {
        return;
    }

    // Store the notification first to prevent duplicate alerts.
    try {
        await Notification.create({
            user: userId,
            title,
            message,
            type,
            dedupeKey
        });
    } catch (error) {
        // A duplicate means this event was already processed.
        if (error.code === 11000) {
            return;
        }

        throw error;
    }
};


// Check the budget after a transaction is added, edited, or deleted.
const checkBudgetAlerts = async ({
    userId,
    category,
    date
}) => {
    if (!category || !date) {
        return;
    }

    const preferences = await getPreferences(userId);

    if (!preferences.budgetAlerts) {
        return;
    }

    const transactionDate = new Date(date);

    if (Number.isNaN(transactionDate.getTime())) {
        return;
    }

    const month = transactionDate.getMonth() + 1;
    const year = transactionDate.getFullYear();

    const budgets = await Budget.find({
        user: userId,
        category,
        month,
        year
    });

    if (budgets.length === 0) {
        return;
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const spending = await Transaction.aggregate([
        {
            $match: {
                user: budgets[0].user,
                type: "expense",
                category,
                date: {
                    $gte: startDate,
                    $lt: endDate
                }
            }
        },
        {
            $group: {
                _id: null,
                totalSpent: {
                    $sum: "$amount"
                }
            }
        }
    ]);

    const totalSpent = spending.length > 0
        ? spending[0].totalSpent
        : 0;

    for (const budget of budgets) {
        const percentageUsed =
            (totalSpent / budget.amount) * 100;

        if (percentageUsed >= 100) {
            await createAndSendNotification({
                userId,
                title: "Budget limit exceeded",
                message: `Your ${category} budget for ${month}/${year} has reached ${percentageUsed.toFixed(1)}%. You have spent ₹${totalSpent.toFixed(2)} against a budget of ₹${budget.amount.toFixed(2)}.`,
                type: "budget_exceeded",
                dedupeKey: `budget:${budget._id}:100`,
            });
        } else if (percentageUsed >= 80) {
            await createAndSendNotification({
                userId,
                title: "Budget warning",
                message: `Your ${category} budget for ${month}/${year} is ${percentageUsed.toFixed(1)}% used. You have spent ₹${totalSpent.toFixed(2)} out of ₹${budget.amount.toFixed(2)}.`,
                type: "budget_warning",
                dedupeKey: `budget:${budget._id}:80`,
            });
        }
    }
};


// Check whether a savings goal has crossed a milestone.
const checkSavingsMilestones = async ({
    goal,
    previousSavedAmount
}) => {
    if (!goal || !goal.targetAmount || goal.targetAmount <= 0) {
        return;
    }

    const preferences = await getPreferences(goal.user);

    if (!preferences.savingsMilestones) {
        return;
    }

    const previousPercentage =
        (Number(previousSavedAmount || 0) / goal.targetAmount) * 100;

    const currentPercentage =
        (Number(goal.savedAmount || 0) / goal.targetAmount) * 100;

    const milestones = [25, 50, 75, 100];

    for (const milestone of milestones) {
        if (
            previousPercentage < milestone &&
            currentPercentage >= milestone
        ) {
            const completed = milestone === 100;

            await createAndSendNotification({
                userId: goal.user,
                title: completed
                    ? "Savings goal completed!"
                    : `${milestone}% savings milestone reached!`,
                message: `Congratulations! You have saved ₹${Number(goal.savedAmount).toFixed(2)} towards your "${goal.name}" goal. You have reached ${milestone}% of your target.`,
                type: completed
                    ? "goal_completed"
                    : "savings_milestone",
                dedupeKey: `goal:${goal._id}:${milestone}`,
            });
        }
    }
};


module.exports = {
    checkBudgetAlerts,
    checkSavingsMilestones,
    getPreferences
};
