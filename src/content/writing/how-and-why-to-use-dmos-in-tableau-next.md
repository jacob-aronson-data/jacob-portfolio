---
title: "How and Why to Use DMOs in Tableau Next"
date: ""
summary: "The end-to-end pipeline in Tableau Next is very similar to the ones you might find in Tableau Server and Tableau Cloud. Almost every step of the process has an analog:"
originalUrl: "https://www.thedataschool.com/jacob-aronson/how-and-why-to-use-dmos-in-tableau-next/"
---


The end-to-end pipeline in Tableau Next is very similar to the ones you might find in Tableau Server and Tableau Cloud. Almost every step of the process has an analog:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-2.png)

The only missing piece here is a comparison for a data model object, which confused me during the beginning of my Tableau Next exploration. Do we really need another step between tables and data modelling?

In actuality, we do not _need_ this intermediate step, but it provides critical future proofing to help keep data pipelines functional in the long run.

To understand their value a bit more, let's walk through the process of building out our first DMO, which will happen in the Salesforce application Data Cloud. Once you are in Data Cloud, navigate to the Data Lake Objects tab:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-3.png)

Once there, you will find the list of Data Lake Objects available in your workspace, which you can bring in as flat files (.csv files), through database connections, or through data streams, set up in the tab to the left. Here is what my environment looks like:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-4.png)

I am going to choose my Broadway Fact Table (fact\_table\_Broadway) to be the guide for this new data model by clicking on it and opening it:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-5.png)

The Data Mapping menu is the key to DMO creation. Clicking start brings us to the following screen where a Data Lake object on the left is ready to be mapped to a new Data Model Object on the right:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-6.png)

Clicking "Select Objects" (and waiting a bit) opens an interface to select how to design your DMO. You can choose one of the standard ones prepared for typical business circumstances, but in my experience I most often opt for a custom data model.

![](/writing/how-and-why-to-use-dmos-in-tableau-next-7.png)

Clicking "New Custom Object" lets you first select among relevant Data Lake Objects as your source (in this case the fact\_table\_Broadway DLO is the only relevant one so the menu was skipped) and choose the corresponding fields that you want to propagate to the DMO:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-8.png)

Once saving, you will be returned to the mapping screen complete with new mappings:  

![](/writing/how-and-why-to-use-dmos-in-tableau-next-9.png)

Here is where the advantage becomes apparent – in the event of name changes. Let's say we get a new data stream with a new title "fact\_table\_Broadway\_NEW\_VERSION" and some different field name choices. With just a DLO this difference would cascade down the pipeline, breaking the logic in semantic models, visualizations, and dashboards. Adding an intermediate DMO makes this process more general.

![](/writing/how-and-why-to-use-dmos-in-tableau-next-10.png)

Let's connect those unmapped fields:

![](/writing/how-and-why-to-use-dmos-in-tableau-next-11.png)

First, open the unmapped fields with the dropdown, click the DLO field you want to map, then hover over the corresponding unmapped DMO field before clicking to set up the connections.

![](/writing/how-and-why-to-use-dmos-in-tableau-next-12.png)

In the end, your mapping will look like this, with adjustments for the new naming that _won't_ propagate throughout the pipeline. Since the semantic model and dashboard have always been receiving the PERSON\_ID and SHOW\_ID definitions, nothing will change! Only the mapping from the DLO to the DMO changes.

![](/writing/how-and-why-to-use-dmos-in-tableau-next-13.png)

When creating a DMO, it will automatically populate into Tableau Next, as well as your Data Model and Data Explorer tabs, where you can explore and preview the result of your mapping.

The concept of an intermediate "airlock" between tables and dashboards was initially confusing, but given the constant changes made at the database level, DMOs can be a little bit of work in the beginning to prevent major headaches later.
