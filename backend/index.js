const express = require("express");
const cors = require("cors");

const db = require("./config/db");
const jwt = require("jsonwebtoken");

const multer = require("multer");
const { storage } = require("./config/cloudinary");
const upload = multer({ storage });

const { verifyToken, requireRole } = require("./middleware/auth");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("CivicFix backend is alive!");
});
app.get("/loaderio-12e2ee7c256bf32d0fdd446018282d85/", (req, res) => {
  res.send("loaderio-12e2ee7c256bf32d0fdd446018282d85");
});
app.get("/api/users", verifyToken, requireRole("ADMIN"), async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, email, role FROM users");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});
app.post("/api/issues", verifyToken, async (req, res) => {
  try {
    const { type, custom_type, description, latitude, longitude, address } =
      req.body;
    const userId = req.user.id;

    const [result] = await db.query(
      "INSERT INTO issues (user_id, type, custom_type, description, latitude, longitude, address) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        userId,
        type,
        custom_type || null,
        description,
        latitude,
        longitude,
        address || null,
      ],
    );

    res.status(201).json({
      message: "Issue reported successfully",
      issue_id: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});
app.get("/api/issues", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT issues.*, users.name AS reported_by 
       FROM issues 
       JOIN users ON issues.user_id = users.id
       ORDER BY issues.created_at DESC`,
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});
// Must be above /api/issues/:id, otherwise Express treats "mine" as an id
app.get("/api/issues/mine", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM issues WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id],
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});
app.get(
  "/api/issues/assigned",
  verifyToken,
  requireRole("EMPLOYEE"),
  async (req, res) => {
    try {
      const [rows] = await db.query(
        "SELECT * FROM issues WHERE assigned_to = ? ORDER BY created_at DESC",
        [req.user.id],
      );
      res.json(rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Something went wrong" });
    }
  },
);
app.get("/api/issues/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query("SELECT * FROM issues WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Issue not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// The only allowed next step for each status. VERIFIED -> ASSIGNED happens through /assign.
const nextStatus = {
  REPORTED: "VERIFIED",
  ASSIGNED: "IN_PROGRESS",
  IN_PROGRESS: "RESOLVED",
};

app.patch(
  "/api/issues/:id/status",
  verifyToken,
  requireRole("EMPLOYEE", "ADMIN"),
  async (req, res) => {
    const { id } = req.params;
    const { status, comment } = req.body;
    const updated_by = req.user.id;

    const connection = await db.getConnection();

    try {
      const [issues] = await connection.query(
        "SELECT status, assigned_to FROM issues WHERE id = ?",
        [id],
      );
      if (issues.length === 0) {
        return res.status(404).json({ error: "Issue not found" });
      }

      const currentStatus = issues[0].status;
      if (nextStatus[currentStatus] !== status) {
        return res
          .status(400)
          .json({
            error: `Cannot change status from ${currentStatus} to ${status}`,
          });
      }

      if (status === "VERIFIED" && req.user.role !== "ADMIN") {
        return res.status(403).json({ error: "Only admins can verify issues" });
      }

      if (
        req.user.role === "EMPLOYEE" &&
        issues[0].assigned_to !== req.user.id
      ) {
        return res
          .status(403)
          .json({ error: "You can only update issues assigned to you" });
      }

      await connection.beginTransaction();

      await connection.query("UPDATE issues SET status = ? WHERE id = ?", [
        status,
        id,
      ]);

      await connection.query(
        "INSERT INTO issue_updates (issue_id, updated_by, status, comment) VALUES (?, ?, ?, ?)",
        [id, updated_by, status, comment],
      );

      await connection.commit();

      res.json({ message: "Status updated successfully" });
    } catch (err) {
      await connection.rollback();
      console.error(err);
      res.status(500).json({ error: "Something went wrong" });
    } finally {
      connection.release();
    }
  },
);

app.patch(
  "/api/issues/:id/priority",
  verifyToken,
  requireRole("ADMIN"),
  async (req, res) => {
    const { id } = req.params;
    const { priority } = req.body;

    const validPriorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    if (!priority || !validPriorities.includes(priority)) {
      return res
        .status(400)
        .json({
          error: `Priority must be one of: ${validPriorities.join(", ")}`,
        });
    }

    const connection = await db.getConnection();

    try {
      const [issue] = await connection.query(
        "SELECT * FROM issues WHERE id = ?",
        [id],
      );
      if (issue.length === 0) {
        return res.status(404).json({ error: "Issue not found" });
      }

      await connection.beginTransaction();

      await connection.query("UPDATE issues SET priority = ? WHERE id = ?", [
        priority,
        id,
      ]);

      await connection.commit();

      res.json({ message: "Priority updated successfully" });
    } catch (err) {
      await connection.rollback();
      console.error(err);
      res.status(500).json({ error: "Something went wrong" });
    } finally {
      connection.release();
    }
  },
);

app.get("/api/issues/:id/history", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT issue_updates.status, issue_updates.comment, issue_updates.created_at,
              users.name AS updated_by
       FROM issue_updates
       JOIN users ON issue_updates.updated_by = users.id
       WHERE issue_updates.issue_id = ?
       ORDER BY issue_updates.created_at ASC`,
      [id],
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.get("/api/notifications", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      `SELECT issue_updates.id, issue_updates.issue_id, issue_updates.status,
              issue_updates.comment, issue_updates.created_at,
              issues.type, users.name AS updated_by
       FROM issue_updates
       JOIN issues ON issue_updates.issue_id = issues.id
       JOIN users ON issue_updates.updated_by = users.id
       WHERE (issues.user_id = ? OR (issues.assigned_to = ? AND issue_updates.status = 'ASSIGNED'))
         AND issue_updates.updated_by != ?
       ORDER BY issue_updates.created_at DESC
       LIMIT 20`,
      [userId, userId, userId],
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

const bcrypt = require("bcrypt");

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, "CITIZEN"],
    );

    res.status(201).json({
      message: "User registered successfully",
      user_id: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = rows[0];

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// Runs before upload.single so rejected requests never reach Cloudinary
async function requireIssueOwnerOrStaff(req, res, next) {
  try {
    const [rows] = await db.query("SELECT user_id FROM issues WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Issue not found" });
    }

    const isOwner = rows[0].user_id === req.user.id;
    const isStaff = req.user.role === "EMPLOYEE" || req.user.role === "ADMIN";
    if (!isOwner && !isStaff) {
      return res
        .status(403)
        .json({ error: "You can only add images to your own issues" });
    }

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

app.post(
  "/api/issues/:id/image",
  verifyToken,
  requireIssueOwnerOrStaff,
  upload.single("image"),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!req.file) {
        return res.status(400).json({ error: "No image uploaded" });
      }

      const imageUrl = req.file.path;
      const isStaff = req.user.role === "EMPLOYEE" || req.user.role === "ADMIN";

      // Staff upload the "after" photo, so the citizen's original photo is never overwritten
      if (isStaff) {
        await db.query(
          "UPDATE issues SET resolved_image_url = ? WHERE id = ?",
          [imageUrl, id],
        );
      } else {
        await db.query("UPDATE issues SET image_url = ? WHERE id = ?", [
          imageUrl,
          id,
        ]);
      }

      res.json({
        message: "Image uploaded successfully",
        image_url: imageUrl,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Something went wrong" });
    }
  },
);

app.post(
  "/api/issues/:id/assign",
  verifyToken,
  requireRole("ADMIN"),
  async (req, res) => {
    const { id } = req.params;
    const { employee_id } = req.body;

    const connection = await db.getConnection();

    try {
      const [issues] = await connection.query(
        "SELECT status, assigned_to FROM issues WHERE id = ?",
        [id],
      );
      if (issues.length === 0) {
        return res.status(404).json({ error: "Issue not found" });
      }

      const [employees] = await connection.query(
        "SELECT name, role FROM users WHERE id = ?",
        [employee_id],
      );
      if (employees.length === 0 || employees[0].role !== "EMPLOYEE") {
        return res
          .status(400)
          .json({ error: "employee_id must belong to an employee" });
      }

      if (issues[0].status === "REPORTED") {
        return res
          .status(400)
          .json({ error: "Issue must be verified before it can be assigned" });
      }

      if (issues[0].status === "RESOLVED") {
        return res
          .status(400)
          .json({ error: "Resolved issues cannot be reassigned" });
      }

      if (issues[0].assigned_to === Number(employee_id)) {
        return res
          .status(409)
          .json({ error: "Issue is already assigned to this employee" });
      }

      await connection.beginTransaction();

      await connection.query(
        "INSERT INTO assignments (issue_id, employee_id) VALUES (?, ?)",
        [id, employee_id],
      );

      await connection.query(
        "UPDATE issues SET status = ?, assigned_to = ? WHERE id = ?",
        ["ASSIGNED", employee_id, id],
      );

      await connection.query(
        "INSERT INTO issue_updates (issue_id, updated_by, status, comment) VALUES (?, ?, ?, ?)",
        [id, req.user.id, "ASSIGNED", `Assigned to ${employees[0].name}`],
      );

      await connection.commit();

      res.status(201).json({ message: "Issue assigned successfully" });
    } catch (err) {
      await connection.rollback();
      console.error(err);
      res.status(500).json({ error: "Something went wrong" });
    } finally {
      connection.release();
    }
  },
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
