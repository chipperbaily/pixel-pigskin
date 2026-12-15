# HQ / admin 0.41 (Dec 14, owner "yes" to removing the address from the not-admin notes) - not released

- The "THIS IS NOT THE ADMIN ACCOUNT" notes on REPORTS and RECORDINGS now say "the owner account" instead of the admin Google address (they still show the address of the account the person IS signed in with). The two "cloud refused ... check that you are signed in" lines say "with the owner account" too.
- Still in the page: the address constant inside the script (it decides who is the admin; a visitor can see it by viewing the page source). The rules, not the page, are what protect the data.
- Tests: hq-v040-signin now 14 (adds: a non-admin account sees "owner account", its own address, never the admin address, on REPORTS and RECORDINGS); hq-v024 line 197 updated. Version strings 0.41. All admin suites pass in the sandbox.
- Backups: *.pre_0.41 in backups\. pigskin-library.html untouched.
