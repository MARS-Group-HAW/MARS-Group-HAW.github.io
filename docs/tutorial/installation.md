---
sidebar_position: 2
sidebar_label: Installation
---

# Installation

The MARS framework is written in C#/.NET, so you need to install the [.NET-SDK](https://dotnet.microsoft.com/en-us/download) on your computer to develop MARS models.

The easiest way is to install [JetBrains Rider](https://www.jetbrains.com/rider/) as an Integrated Development Environment (IDE). This will handle the installation of .NET for you and give an easy way to execute and debug your models. Rider is [free for non commercial use](https://blog.jetbrains.com/blog/2024/10/24/webstorm-and-rider-are-now-free-for-non-commercial-use/).


:::info

For a more playful introduction into modelling with MARS, have a look at the [MARS Explorer](mars-explorer.md), which provides a simpler IDE suited for smaller models and first steps into MARS.

:::

## NuGet Packages

The MARS framework is organized in [NuGet packages](https://www.nuget.org/packages/Mars.Life.Simulations/). To install the framework in your application, use the public NuGet feed and make sure your project targets a compatible .NET version (MARS LIFE 6.x requires .NET 10; check the [package page](https://www.nuget.org/packages/Mars.Life.Simulations/) for the current requirements).

[![](https://img.shields.io/nuget/v/Mars.Life.Simulations?label=Mars.Life.Simulations)](https://www.nuget.org/packages/Mars.Life.Simulations/)

The runtime system is available as a public NuGet package and can simply be added to your project using the `dotnet` CLI with:



```bash
dotnet add package Mars.Life.Simulations
```

Or if you are using an IDE:

- For Visual Studio, right-click on the **References** item in your solution folder, and select **Manage NuGet Packages**.
- For JetBrains Rider, click on NuGet package management below.

Search for `Mars.Life.Simulations` and select Install.

The `Mars.Life.Simulations` package provides the base for all MARS models. For models in need of more complex movement and modalities (walking, driving, …) have a look at [SmartOpenHamburg](./soh/) as well. Its source code, including many ready-to-run scenarios, is maintained in the public [model-soh repository](https://github.com/MARS-Group-HAW/model-soh).


## `config.json` validation in Rider

The simulation configuration is generally stored in a [`config.json` file](./configuration/sim_config_options.md). Because JSON is a pure data format and not a schema-based format, it has no native support for schema definitions. But it would be nice to have a guideline how to fill the `config.json`, knowing which options are available and which parts of configuration are mandatory.

For this purpose, we use [_JSON Schema_](https://json-schema.org/). It is supported by multiple IDEs; the following describes a short introduction how to use it in Rider.

Open the `JetBrainsRider > Preferences` menu. Go to `Languages & Framework > Schemas and DTDs > JSON Schema Mappings`. Paste the URL of the MARS schema to `Schema file or URL`:

```
https://mars-group-haw.github.io/mars_config.schema.json
```

Use the preselected `Schema version: JSON Schema version 4`. 

Add a `File path pattern` for files that are named `config.json`. `Save`.

![rider_preferences_schema](rider_json_schema_preferences.png)

That's it. Now you have full schema support for manipulation on your simulation configuration json-file.


![rider_json_schema](rider_json_schema.png)