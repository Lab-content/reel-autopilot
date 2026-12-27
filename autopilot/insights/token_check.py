"""Weekly: does the Meta token still work, and for how long? Meta ends the access to data about 90 days after the last login."""
import datetime as dt

from autopilot.common.ctx import Ctx, iso, now, run_main
from autopilot.post.meta import Meta, MetaError


def main():
    c, meta = Ctx(need=("drive",)), Meta()
    try:
        meta.get(meta.page, fields="id")
        meta.get(meta.ig, fields="id")
    except MetaError as e:
        text = "Le token ne marche plus : refais l'étape 4 de MANUAL_STEPS.md." if e.code == 190 else str(e)
        c.alert(f"token-{iso(now())[:10]}", "Token Meta à vérifier", text, "error")
        print("token: refused")
        return 1
    try:  # the token works: a failed date check must not turn the run red
        d = meta.get("debug_token", input_token=meta.tok)["data"]
    except MetaError:
        d = {}
    ends = [t for t in (d.get("expires_at"), d.get("data_access_expires_at")) if t]
    if ends and min(ends) - now().timestamp() < 21 * 86400:
        day = dt.datetime.fromtimestamp(min(ends), dt.timezone.utc)
        c.alert(f"token-ends-{iso(now())[:10]}", "Token Meta à refaire", f"L'accès se termine le {day:%d/%m/%Y} : refais l'étape 4 de MANUAL_STEPS.md avant.", "error")
    print("token: ok")
    return 0


if __name__ == "__main__":
    run_main("autopilot-token-check", main)
