const chaiHttp = require("chai-http");
const chai = require("chai");
const assert = chai.assert;
const server = require("../server");

chai.use(chaiHttp);

suite("Functional Tests", function () {
  let testIssueId; // to store _id of created issue for later tests

  // 1. Create an issue with every field
  test("Create an issue with every field", function (done) {
    chai
      .request(server)
      .post("/api/issues/test-project")
      .send({
        issue_title: "Test Issue",
        issue_text: "This is a test issue",
        created_by: "Tester",
        assigned_to: "Chai",
        status_text: "In Progress",
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, "_id");
        assert.property(res.body, "issue_title");
        assert.equal(res.body.issue_title, "Test Issue");
        assert.equal(res.body.assigned_to, "Chai");
        testIssueId = res.body._id;
        done();
      });
  });

  // 2. Create an issue with only required fields
  test("Create an issue with only required fields", function (done) {
    chai
      .request(server)
      .post("/api/issues/test-project")
      .send({
        issue_title: "Required Fields Issue",
        issue_text: "Only required fields",
        created_by: "Tester",
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.assigned_to, "");
        assert.equal(res.body.status_text, "");
        assert.equal(res.body.open, true);
        done();
      });
  });

  // 3. Create an issue with missing required fields
  test("Create an issue with missing required fields", function (done) {
    chai
      .request(server)
      .post("/api/issues/test-project")
      .send({ issue_title: "Missing Fields" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, "required field(s) missing");
        done();
      });
  });

  // 4. View issues on a project
  test("View issues on a project", function (done) {
    chai
      .request(server)
      .get("/api/issues/test-project")
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        done();
      });
  });

  // 5. View issues on a project with one filter
  test("View issues with one filter", function (done) {
    chai
      .request(server)
      .get("/api/issues/test-project")
      .query({ open: true })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach((issue) => {
          assert.equal(issue.open, true);
        });
        done();
      });
  });

  // 6. View issues on a project with multiple filters
  test("View issues with multiple filters", function (done) {
    chai
      .request(server)
      .get("/api/issues/test-project")
      .query({ open: true, issue_title: "Test Issue" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach((issue) => {
          assert.equal(issue.open, true);
          assert.equal(issue.issue_title, "Test Issue");
        });
        done();
      });
  });

  // 7. Update one field on an issue
  test("Update one field on an issue", function (done) {
    chai
      .request(server)
      .put("/api/issues/test-project")
      .send({ _id: testIssueId, issue_text: "Updated text" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, "successfully updated");
        assert.equal(res.body._id, testIssueId);
        done();
      });
  });

  // 8. Update multiple fields on an issue
  test("Update multiple fields on an issue", function (done) {
    chai
      .request(server)
      .put("/api/issues/test-project")
      .send({
        _id: testIssueId,
        issue_text: "Multi-update",
        assigned_to: "Updated",
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, "successfully updated");
        done();
      });
  });

  // 9. Update an issue with missing _id
  test("Update issue with missing _id", function (done) {
    chai
      .request(server)
      .put("/api/issues/test-project")
      .send({ issue_text: "No _id" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, "missing _id");
        done();
      });
  });

  // 10. Update an issue with no fields to update
  test("Update issue with no fields", function (done) {
    chai
      .request(server)
      .put("/api/issues/test-project")
      .send({ _id: testIssueId })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, "no update field(s) sent");
        assert.equal(res.body._id, testIssueId);
        done();
      });
  });

  // 11. Update an issue with an invalid _id
  test("Update issue with invalid _id", function (done) {
    chai
      .request(server)
      .put("/api/issues/test-project")
      .send({ _id: "invalidid", issue_text: "Test" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, "could not update");
        assert.equal(res.body._id, "invalidid");
        done();
      });
  });

  // 12. Delete an issue
  test("Delete an issue", function (done) {
    chai
      .request(server)
      .delete("/api/issues/test-project")
      .send({ _id: testIssueId })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, "successfully deleted");
        assert.equal(res.body._id, testIssueId);
        done();
      });
  });

  // 13. Delete an issue with an invalid _id
  test("Delete issue with invalid _id", function (done) {
    chai
      .request(server)
      .delete("/api/issues/test-project")
      .send({ _id: "invalidid" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, "could not delete");
        assert.equal(res.body._id, "invalidid");
        done();
      });
  });

  // 14. Delete an issue with missing _id
  test("Delete issue with missing _id", function (done) {
    chai
      .request(server)
      .delete("/api/issues/test-project")
      .send({})
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, "missing _id");
        done();
      });
  });
});
