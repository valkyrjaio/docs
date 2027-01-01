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
products:
    - title: Meet Valkyrja
      text: Valkyrja guides your application from a request to a response. It does the heavy lifting, so you can focus on your application.
      image: { src: https://raw.githubusercontent.com/valkyrjaio/art/26.x/full-logo/orange/default.png, width: 1856, height: 1082 }
      actions:
          - { text: See what it includes, link: /valkyrja }
start:
    title: Start your first application
    text: Choose your language to see how to install Valkyrja.
    languages:
        - { label: PHP, link: /docs/valkyrja/26.x/php/getting-started }
        - { label: Java, link: 'https://github.com/valkyrjaio/valkyrja-java#installation' }
        - { label: TypeScript, link: 'https://github.com/valkyrjaio/valkyrja-ts#installation' }
        - { label: Go, link: 'https://github.com/valkyrjaio/valkyrja-go#add-to-an-existing-project' }
cards:
    title: Explore
    items:
        - title: Sindri
          text: The build tool that generates the cache. Your application needs it only in development.
          links:
              - { label: PHP, link: 'https://github.com/valkyrjaio/sindri-php' }
              - { label: Java, link: 'https://github.com/valkyrjaio/sindri-java' }
              - { label: TypeScript, link: 'https://github.com/valkyrjaio/sindri-ts' }
        - title: Starter app
          text: An application to build on, as a GitHub template.
          links:
              - { label: PHP, link: 'https://github.com/valkyrjaio/valkyrja-starter-app-php' }
              - { label: Java, link: 'https://github.com/valkyrjaio/valkyrja-starter-app-java' }
              - { label: TypeScript, link: 'https://github.com/valkyrjaio/valkyrja-starter-app-ts' }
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
            ContainerContract container,
            RouteContract route) {
        return new TextResponse(
                "Hello from Valkyrja!",
                StatusCode.OK,
                new HeaderCollection());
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

```go [Go]
// Preview: coming with version 27
type HelloProvider struct{}

func (p *HelloProvider) GetRoutes() []contract.RouteContract {
	return []contract.RouteContract{
		&data.Route{
			Path:    "/hello",
			Name:    "hello",
			Handler: p.Hello,
		},
	}
}

func (p *HelloProvider) Hello(
	c ctnContract.ContainerContract,
	route contract.RouteContract,
) (msgContract.ResponseContract, error) {
	return response.NewTextResponse(
		"Hello from Valkyrja!",
		constant.StatusCodeOk,
		header.NewHeaderCollection(),
	), nil
}
```

```python [Python]
# Preview: coming with version 27
class HelloProvider(HttpRouteProviderContract):
    def get_controller_classes(self) -> list[type]:
        return []

    def get_routes(self) -> list[RouteContract]:
        return [
            Route(
                path='/hello',
                name='hello',
                handler=HelloProvider.hello,
            ),
        ]

    @staticmethod
    def hello(
        container: ContainerContract,
        route: RouteContract,
    ) -> ResponseContract:
        return TextResponse('Hello from Valkyrja!')
```

:::
