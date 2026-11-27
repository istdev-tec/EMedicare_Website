import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("PATIENT", "RECEPTIONIST"));

const idSchema = z.string().uuid();

const notificationSelect = {
  id: true,
  title: true,
  message: true,
  is_read: true,
  created_at: true,
};

// GET NOTIFICATIONS
router.get("/", async (req, res) => {
  const userId = req.user.id;

  const [notifications, unreadCount] = await Promise.all([
    prisma.notifications.findMany({
      where: {
        user_id: userId,
      },

      select: notificationSelect,

      orderBy: {
        created_at: "desc",
      },
    }),

    prisma.notifications.count({
      where: {
        user_id: userId,
        is_read: false,
      },
    }),
  ]);

  return res.json({
    success: true,
    notifications,
    unreadCount,
  });
});

router.get("/unread-count", async (req, res) => {
  const unreadCount = await prisma.notifications.count({
    where: {
      user_id: req.user.id,
      is_read: false,
    },
  });

  return res.json({
    success: true,
    unreadCount,
  });
});

// MARK ALL NOTIFICATIONS AS READ
router.patch("/read-all", async (req, res) => {
  const result = await prisma.notifications.updateMany({
    where: {
      user_id: req.user.id,
      is_read: false,
    },

    data: {
      is_read: true,
    },
  });

  return res.json({
    success: true,
    message: "All notifications marked as read.",
    updatedCount: result.count,
  });
});

// MARK NOTIFICATION AS READ
router.patch("/:id/read", async (req, res) => {
  const id = idSchema.parse(req.params.id);

  const result = await prisma.notifications.updateMany({
    where: {
      id,
      user_id: req.user.id,
    },

    data: {
      is_read: true,
    },
  });

  if (result.count === 0) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  return res.json({
    success: true,
    message: "Notification marked as read.",
  });
});

router.use((error, req, res, next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0].message,
    });
  }

  console.error("Notification error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to complete notification operation.",
  });
});

export default router;
