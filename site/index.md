---
title: Valkyrja
titleTemplate: One framework for web, console, gRPC and queue applications
description: Valkyrja is a fast, light and robust framework for web, console, gRPC and queue applications.
layout: HomePage
hero:
    title: One framework for every way your application runs
    text: Valkyrja is a fast, light and robust framework for web, console, gRPC and queue applications. Each one shares the same container, the same events and the same structure.
    actions:
        - { text: Read the docs, link: /docs/, primary: true }
        - { text: Meet Valkyrja, link: /valkyrja }
    note: Version 26 is supported in PHP. Java, TypeScript and Go are previews, and the documentation of each one lists its components.
sections:
    - title: Why Valkyrja
      items:
          - title: One architecture
            text: A web request and a console command run through the same kind of application. What you learn for one, you use for the other.
          - title: Explicit and typed
            text: A route names its handler, and a handler is a typed function. You can read where a request goes, and so can your tools.
          - title: Middleware at every stage
            text: Run your code when a route matches, before a response is sent, after it is sent, or when something is thrown.
          - title: Quick to start
            text: Sindri generates the routes and the bindings before you deploy, so nothing is scanned at boot. Without it, everything still works.
          - title: Ready for long-running servers
            text: Use FrankenPHP, OpenSwoole or RoadRunner with PHP, and Jetty, Netty or Tomcat with Java.
          - title: Familiar in every language
            text: Every port follows one definition. The container and the events have the same names and the same shape.
start:
    title: Start your first application
    text: This command creates a working PHP application from the starter app, ready for your own routes.
    command: composer create-project valkyrja/application your-project
    link: /valkyrja
    linkText: See every way to install it
cards:
    title: Explore
    items:
        - { title: Valkyrja, text: The framework. See what it includes and how to install it., link: /valkyrja, linkText: Meet Valkyrja }
        - { title: Sindri, text: The build tool that generates the cache. Your application needs it only in development., link: 'https://github.com/valkyrjaio/sindri-php', linkText: View on GitHub }
        - { title: Starter app, text: 'A working PHP application to build on, as a GitHub template.', link: 'https://github.com/valkyrjaio/valkyrja-starter-app-php', linkText: View on GitHub }
---

::: code-group

```php [PHP]
final class HelloController
{
    #[Route(path: '/hello', name: 'hello')]
    #[Handler([self::class, 'hello'])]
    public static function hello(
        ContainerContract $container,
        RouteContract $route,
    ): ResponseContract {
        return new TextResponse('Hello from Valkyrja!');
    }
}
```

```java [Java]
public final class HelloController {

    @Route(path = "/hello", name = "hello")
    @Handler(
            handlerClass = HelloController.class,
            handlerMethod = "hello")
    public static ResponseContract hello(
            ContainerContract container, RouteContract route) {
        return new TextResponse(
                "Hello from Valkyrja!", StatusCode.OK, new HeaderCollection());
    }
}
```

```ts [TypeScript]
export class HelloController {
    @Route({ path: '/hello', name: 'hello' })
    @RouteHandler([() => HelloController, 'hello'])
    static hello(
        container: ContainerContract,
        route: RouteContract,
    ): ResponseContract {
        return new TextResponse('Hello from Valkyrja!');
    }
}
```

:::
