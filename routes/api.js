"use strict";

const { v4: uuidv4 } = require("uuid");

module.exports = function (app) {
  // In-memory storage for issues
  let projects = {};

  app
    .route("/api/issues/:project")

    // GET: View issues
    .get(function (req, res) {
      const project = req.params.project;
      const query = req.query;

      if (!projects[project]) projects[project] = [];

      let issues = projects[project].filter((issue) => {
        for (let key in query) {
          if (query[key] != issue[key]) return false;
        }
        return true;
      });

      res.json(issues);
    })

    // POST: Create a new issue
    .post(function (req, res) {
      const project = req.params.project;
      const {
        issue_title,
        issue_text,
        created_by,
        assigned_to = "",
        status_text = "",
      } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: "required field(s) missing" });
      }

      const newIssue = {
        _id: uuidv4(),
        issue_title,
        issue_text,
        created_by,
        assigned_to,
        status_text,
        created_on: new Date(),
        updated_on: new Date(),
        open: true,
      };

      if (!projects[project]) projects[project] = [];
      projects[project].push(newIssue);

      res.json(newIssue);
    })

    // PUT: Update an existing issue
    .put(function (req, res) {
      const project = req.params.project;
      const { _id, ...fields } = req.body;

      if (!_id) return res.json({ error: "missing _id" });
      if (Object.keys(fields).length === 0)
        return res.json({ error: "no update field(s) sent", _id });

      if (!projects[project]) projects[project] = [];

      const issueIndex = projects[project].findIndex((i) => i._id === _id);

      if (issueIndex === -1) {
        // _id not found
        return res.json({ error: "could not update", _id });
      }

      // Update only non-empty fields
      for (let key in fields) {
        if (fields[key] !== "")
          projects[project][issueIndex][key] = fields[key];
      }
      projects[project][issueIndex].updated_on = new Date();

      res.json({ result: "successfully updated", _id });
    })

    // DELETE: Delete an issue
    .delete(function (req, res) {
      const project = req.params.project;
      const { _id } = req.body;

      if (!_id) return res.json({ error: "missing _id" });
      if (!projects[project]) projects[project] = [];

      const index = projects[project].findIndex((i) => i._id === _id);
      if (index === -1) return res.json({ error: "could not delete", _id });

      projects[project].splice(index, 1);
      res.json({ result: "successfully deleted", _id });
    });
};
