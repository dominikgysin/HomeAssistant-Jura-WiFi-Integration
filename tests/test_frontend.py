"""Tests for loading the dashboard card."""

from pathlib import Path
from unittest.mock import patch

from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from custom_components.jura_wifi.const import DOMAIN
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration
from homeassistant.setup import async_setup_component


async def test_card_is_registered_and_served(
    hass: HomeAssistant, hass_client: ClientSessionGenerator, tmp_path: Path
) -> None:
    """The frontend receives the versioned URL and Home Assistant serves the card."""
    for folder in ("static", "frontend_latest", "frontend_es5"):
        (tmp_path / folder).mkdir()
    with patch(
        "homeassistant.components.frontend._frontend_root", return_value=tmp_path
    ):
        assert await async_setup_component(hass, "frontend", {})
    assert await async_setup_component(hass, DOMAIN, {})

    integration = await async_get_integration(hass, DOMAIN)
    url = f"/{DOMAIN}/jura-card.js?v={integration.version}"
    assert url in hass.data[DATA_EXTRA_MODULE_URL].urls
    client = await hass_client()
    response = await client.get(url)
    assert response.status == 200
    expected = Path(__file__).parents[1] / "custom_components" / DOMAIN / "frontend"
    assert await response.read() == (expected / "jura-card.js").read_bytes()
