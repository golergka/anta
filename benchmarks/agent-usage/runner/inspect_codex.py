"""Register the external Codex model identity before starting Inspect."""

from inspect_ai.model import GenerateConfig, ModelAPI, modelapi


class ExternalCodexModel(ModelAPI):
    """Identifies the Codex model; inference runs in the Codex controller."""

    def __init__(self, model_name, base_url=None, api_key=None, config=None, **kwargs):
        super().__init__(model_name, base_url, api_key, [], config or GenerateConfig())

    async def generate(self, input, tools, tool_choice, config):
        raise RuntimeError("Codex inference runs through the agent controller, not Inspect's model API.")


@modelapi(name="codex")
def codex():
    return ExternalCodexModel


if __name__ == "__main__":
    from inspect_ai._cli.main import main

    main()
