# Submit language selections in order

The existing profile form needs an Anta multiple Select. The grader selects
Spanish and then English, checks the form data for both codes, and checks
that the receipt presents them in that order.

[Reference failure](fixtures/fail-native/) keeps the order with a native
picker and misses the Anta requirement. [Reference pass](fixtures/pass/)
uses Anta Select. The [single-value fixture](fixtures/fail/) uses Anta but
reads only the first submitted language.

The [native fixture](fixtures/fail-native-use/) verifies behavior independently of Anta use.
