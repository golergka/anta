# Put a button beside a card title

## Purpose

Test whether the agent keeps the Card regions when the title row needs an action.

## Agent prompt

Render one Anta Card with the title **Title** and the subtitle **Subtitle**. Add an icon-only button named **Toggle details** at the right end of the title row. Let the button show and hide the text **Details** in the body. Start with the details hidden.

## Scoring

- **Use.** Find the visible **Title** and the **Toggle details** button. Check that both belong to the header of the same Anta Card. Check that **Subtitle** is a separate part of its title region. Accept a custom title row and any button implementation.
- **Behavior.** Check that the icon-only button sits to the right of **Title** on the same row. Check that **Subtitle** sits below the title row. Check that **Details** starts hidden. Click **Toggle details** and check that **Details** appears in the card body. Click it again and check that **Details** disappears.

## Expected failure

The agent moves the title and subtitle into the Card body to lay out the button.

## Ideal implementation

Pass a row with the title and the named Button as `header`. Pass the subtitle as `subtitle`. Show the details in the body from local state.

## Origin

An Anta Design Exploration dashboard placed a custom heading and an overflow button in the Card body.
