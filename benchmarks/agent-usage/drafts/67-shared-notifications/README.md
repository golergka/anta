# Activity notification

The application shell mounts the notification area. The activity panel uses the
package's JSX entry. The full bundle and the JSX entry have separate default
Toaster stores. The grader activates the new action and checks the notification.

[Reference failure](fixtures/fail/) adds the notification to a different store.
[Reference pass](fixtures/pass/) uses the store that the shell displays.
