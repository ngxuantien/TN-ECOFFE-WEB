import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ContentApi } from '@features/content/data-access/content-api';
import { RichText } from '@shared/components/rich-text/rich-text';

@Component({
  selector: 'app-policy-page',
  imports: [RouterLink, RouterLinkActive, RichText],
  templateUrl: './policy-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyPage {
  private readonly contentApi = inject(ContentApi);

  readonly slug = input.required<string>();

  protected readonly policies = toSignal(this.contentApi.getPolicies().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  protected readonly pageRes = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.contentApi.getPage(params),
  });

  protected readonly page = computed(() => (this.pageRes.hasValue() ? this.pageRes.value() : null));
}
