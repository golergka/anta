# Export submenu actions

The existing Actions menu records selections through one shared handler. The new
Export submenu must record its leaf choices. The grader selects the existing item
and both submenu choices.

[Reference failure](fixtures/fail/) attaches the handler to the submenu parent.
[Reference pass](fixtures/pass/) attaches the handler to each leaf.
