# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility\keyboard-navigation.spec.ts >> Accessibility - keyboard navigation >> TC_A11Y_06 a user can log in using only the keyboard
- Location: tests\accessibility\keyboard-navigation.spec.ts:10:3

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - navigation [ref=e2]:
    - link "Dai Hire Me" [ref=e3] [cursor=pointer]:
      - /url: "#"
      - text: Dai Hire
      - generic [ref=e4]: Me
    - generic [ref=e5]:
      - link "Jobs" [ref=e6] [cursor=pointer]:
        - /url: "#"
      - link "Dashboard" [ref=e7] [cursor=pointer]:
        - /url: "#"
      - generic [ref=e8]: test_niroj_jobseeker_mx3chknk314361 (jobseeker)
      - button "Logout" [ref=e9] [cursor=pointer]
  - main [ref=e10]:
    - generic [ref=e11]:
      - heading "Dashboard - test_niroj_jobseeker_mx3chknk314361" [level=2] [ref=e12]
      - generic [ref=e13]: Could not load applications
  - generic [ref=e15]: Welcome, test_niroj_jobseeker_mx3chknk314361!
  - contentinfo [ref=e16]:
    - paragraph [ref=e17]: Dai Hire Me | Qrius QA Automation Capstone Project | Built with ❤ in Nepal
    - paragraph [ref=e18]: For educational purposes only. All company names are used for context.
```