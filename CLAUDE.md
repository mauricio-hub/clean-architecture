# Clean Backend

@AGENTS.md

Apply the shared rules to every change. Before creating files, inspect the
existing module and mirror its layout under the backend root.

Always enforce dependency inversion. Use cases receive domain interfaces
through constructor injection. Concrete repositories implement those interfaces
in infrastructure. Verify file placement and dependency direction before delivery.
