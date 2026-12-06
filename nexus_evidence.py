"""Validate field citations before publishing the offline catalogue."""
from datetime import date
from urllib.parse import urlsplit

OFFICIAL = {'university', 'government', 'official_body'}


def check_observations(book, data):
    if book.keys() != {'version', 'fields'} or book['version'] != 1:
        raise ValueError('Unknown field evidence format')
    for dataset, records in book['fields'].items():
        catalogue = {r['id']: r for r in data[dataset]}
        for rid, fields in records.items():
            for key, observations in fields.items():
                original = catalogue[rid][key]
                if not observations or original is None:
                    raise ValueError(f'Empty evidence or missing target for {dataset}/{rid}/{key}')
                if not any(o['value'] == original for o in observations):
                    raise ValueError(f'Observations do not identify the recorded value of {rid}/{key}')
                sources = set()
                for o in observations:
                    if o.keys() != {'value','status','source_url','source_type','retrieved_on','last_reviewed_on','ai_summarised'}:
                        raise ValueError('Incomplete observation')
                    u = urlsplit(o['source_url'])
                    if u.scheme != 'https' or not u.hostname or u.username or u.password:
                        raise ValueError('Expected an HTTPS citation without credentials')
                    if o['source_url'] in sources or o['value'] is None:
                        raise ValueError('Duplicate source or empty observation')
                    sources.add(o['source_url'])
                    if date.fromisoformat(o['retrieved_on']) > date.fromisoformat(o['last_reviewed_on']):
                        raise ValueError('Review precedes retrieval')
                    if type(o['ai_summarised']) is not bool or o['status'] not in {'VERIFIED','PARTIAL','UNVERIFIED'}:
                        raise ValueError('Invalid observation classification')
                    kind = o['source_type']
                    if kind not in OFFICIAL | {'secondary','archive','community'}:
                        raise ValueError('Unknown source type')
                    if o['status'] == 'VERIFIED' and (o['ai_summarised'] or kind not in OFFICIAL):
                        raise ValueError('Official field evidence is required')
                    if (dataset == 'reddit_insights' or kind == 'community') and o['status'] != 'UNVERIFIED':
                        raise ValueError('Community evidence must remain unverified')
