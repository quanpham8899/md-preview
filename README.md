# A README for MD Preview

## Run

```bash
git clone https://github.com/quanpham8899/md-preview.git
cd md-preview
make md
```

To Stop the services

```bash
make stop
```

Default port is `3050`. You can change it in the `Makefile`.

Store all markdows files in `./planner/` folders allow the program to auto detect and preview.

## Features

- Preview markdown files with various elements including HTML, code blocks, lists, links, images, tables, and blockquotes.
![image_1](./public/assets/demo_1.png)
