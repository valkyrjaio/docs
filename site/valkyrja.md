---
title: Valkyrja framework
description: What the Valkyrja framework does, why to use it, and how to install it.
layout: LandingPage
hero:
    eyebrow: The framework
    title: Valkyrja
    text: Valkyrja guides your application from a request to a response. It does the heavy lifting, so you can focus on your application.
    actions:
        - { text: Read the docs, link: '#documentation', primary: true }
        - { text: View on GitHub, link: 'https://github.com/valkyrjaio' }
    image: { src: https://raw.githubusercontent.com/valkyrjaio/art/26.x/full-logo/orange/default.png, width: 1856, height: 1082 }
    note: Version 26 is supported in PHP. Java, TypeScript and Go are previews.
sections:
    - title: What version 26 includes for PHP
      text: The previews hold a part of this list. The documentation of each language shows which components it has.
      items:
          - { title: HTTP, text: 'Routes, requests, responses, and middleware at every stage.' }
          - { title: CLI, text: 'Commands with arguments, options, and formatted output.' }
          - { title: gRPC, text: 'Services and their methods, routed like web requests. You add the server adapter.' }
          - { title: Queue, text: 'Jobs over Redis, SQS, AMQP, Pub/Sub, Beanstalkd, or your database.' }
          - { title: Container, text: 'Dependency injection that creates a service only when you ask for it.' }
          - { title: Events, text: 'Typed events and listeners that keep your parts separate.' }
          - { title: ORM, text: 'Entities, repositories, and migrations.' }
          - { title: Views, text: 'Templates and view responses.' }
          - { title: Auth and validation, text: 'Sign-in, sessions, password hashing, and rules for incoming data.' }
    - title: Why choose it
      items:
          - { title: Replace any part, text: 'The components sit behind contracts. Bind your own class, and the framework uses it.' }
          - { title: Tested completely, text: 'Each change passes the full test suite with full line coverage, and static analysis.' }
          - { title: A release you can plan for, text: 'One major version a year, with two years of security fixes for a supported version.' }
languages:
    title: Read the docs
    product: valkyrja
content:
    title: Install it
    text: Add the framework to a project, or start a PHP project from the starter app.
---

::: code-group

```bash [PHP]
# Start a new application
composer create-project valkyrja/application your-project

# Or add the framework to a project
composer require valkyrja/valkyrja
```

```kotlin [Java]
// build.gradle.kts
implementation("io.valkyrja:valkyrja:26.+")
```

```bash [TypeScript]
npm install @valkyrjaio/valkyrja
```

```bash [Go]
go get github.com/valkyrjaio/valkyrja-go/v26
```

:::
