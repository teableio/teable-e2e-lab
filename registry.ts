import smokeAuthUserCase from "./cases/smoke/y153-auth-user.case";
import userModeValuesCase from "./cases/field/y873-user-mode-switch-keeps-values.case";
import userModeFiltersCase from "./cases/field/y874-user-mode-switch-keeps-filters.case";
import recordBulkUpdate100MixedLandsCase from "./cases/record/y154-bulk-update-100-mixed-lands.case";
import lookupOfRollupCreateCase from "./cases/record/y334-a-row-when-a-looked-up-total-lost-its-rule.case";
import aiConfigOnlyChangePlanCase from "./cases/field/y336-change-only-the-instruction-behind-a-column.case";
import emptyWriteNormalizationCase from "./cases/record/y566-clear-a-cell-and-have-it-count-as-empty.case";
import tableDeleteCollaboratorRecoveryCase from "./cases/table/y248-collaborator-leaves-deleted-table.case";
import archiveRecountCase from "./cases/record/y1-archive-the-rows-a-count-was-counting.case";
import projectedGroupHeadersCase from "./cases/view/y569-a-grouped-view-asked-for-one-column.case";
import dateGroupDayStatisticsCase from "./cases/aggregation/y1281-a-day-of-rows-and-one-total.case";
import formulaBranchAlertCase from "./cases/formula/y1282-a-branch-that-was-not-taken.case";
import wideWindowSocketLoadCase from "./cases/realtime/y1286-a-long-table-opened-on-a-page.case";
import provisionWindowReadRaceCase from "./cases/table/y1287-a-table-being-changed-is-still-there.case";
import numberShowAsClearedCase from "./cases/field/y1288-turning-off-a-bar-turns-it-off.case";
import sharePickerEmailOracleCase from "./cases/base-share/y1289-a-shared-picker-and-an-email-address.case";
import wholeBaseShareReplayCase from "./cases/base-share/y1290-a-share-link-and-somebody-elses-base.case";
import sidewaysPhotoDimensionsCase from "./cases/attachment/y1291-a-photo-taken-sideways.case";
import twoWayLinkDeleteCleanupCase from "./cases/link/y1292-a-deleted-row-stops-being-named.case";
import pluginSecretInListCase from "./cases/plugin/y1293-the-list-of-plugins-and-a-secret.case";
import uploadPathFromTheClientCase from "./cases/attachment/y1294-where-an-upload-lands.case";
import oauthScopeNotWidenedCase from "./cases/authority/y1295-an-approved-app-and-everything-else.case";
import hiddenNodeStillReferencedCase from "./cases/authority/y1296-a-withheld-table-named-in-its-folder.case";
import tokenReachesItsOwnArtifactCase from "./cases/authority/y1297-a-token-reads-back-what-it-made.case";
import formSubmitFlagCannotBrickCase from "./cases/base-share/y1298-a-shared-form-that-refuses-everybody.case";
import linkPickerForeignScopeCase from "./cases/authority/y1299-a-link-picker-that-offers-nothing.case";
import restrictedCannotShareABaseCase from "./cases/authority/y1300-sharing-a-view-and-sharing-the-base.case";
import searchHiddenFieldInlinedViewCase from "./cases/search/y1283-a-search-inside-a-view-that-hides-a-column.case";
import dateGroupMonthStatisticsCase from "./cases/aggregation/y1284-a-month-of-rows-and-one-total.case";
import rollupExpressionConvertCase from "./cases/lookup/y1285-turn-a-list-of-people-into-a-count.case";
import lookupMultiplicityVoCase from "./cases/lookup/y340-a-borrowed-people-column-over-many-rows.case";
import linkPickerShareLookupCase from "./cases/link/y570-the-picker-behind-a-borrowed-link.case";
import manyoneTypecastShapeCase from "./cases/link/y571-fill-a-one-row-link-in-by-name.case";
import rowCountSearchProjectionCase from "./cases/search/y572-how-many-results-with-a-column-hidden.case";
import shareCopyOutsidePanelCase from "./cases/base-share/y574-copy-a-share-past-a-panel-outside-it.case";
import lookupSelectChoicesKeptCase from "./cases/lookup/y575-repoint-a-borrowed-choice-column.case";
import booleanFormulaFilterCase from "./cases/filter/y576-filter-a-worked-out-yes-no-column.case";
import duplicateBaseRecentListCase from "./cases/base-share/y577-a-duplicated-base-in-the-recent-list.case";
import fieldOptionPreservationCase from "./cases/field/y422-y428-field-options-survive-edits.case";
import departmentShareUserPickerCase from "./cases/base-share/y429-department-member-appears-in-share-picker.case";
import staleViewColumnMetaCase from "./cases/view/y578-a-view-that-still-describes-a-deleted-column.case";
import nestedFilterConjunctionCase from "./cases/filter/y579-a-group-inside-a-group.case";
import conditionalRollupUserMatchCase from "./cases/lookup/y565-hours-owned-by-anyone-on-this-row.case";
import weekdayStartDayCase from "./cases/formula/y563-a-day-number-when-weeks-start-on-monday.case";
import fromnowUnitCase from "./cases/formula/y556-how-long-ago-in-days.case";
import formulaOverSystemColumnsCase from "./cases/formula/y564-columns-worked-out-from-a-new-row.case";
import trackedModifiedSortCase from "./cases/view/y568-sort-by-a-narrowed-last-changed-column.case";
import dateSortHiddenTimeCase from "./cases/view/sort-a-date-that-hides-the-hour.case";
import lookupNumberSortCase from "./cases/lookup/sort-by-a-borrowed-number.case";
import rollupOverLookupValuesCase from "./cases/lookup/summarise-a-borrowed-column.case";
import newFieldInCustomizedViewCase from "./cases/view/a-new-column-stays-off-a-trimmed-form.case";
import trashBehindALookupOfLinkCase from "./cases/table/trash-a-table-behind-a-borrowed-link.case";
import formulaCascadeBlankNumberCase from "./cases/formula/a-blank-that-becomes-a-number-and-back.case";
import formulaMonthNestedTotalsCase from "./cases/aggregation/nested-totals-under-a-worked-out-month.case";
import linkNarrowedRollupRefreshCase from "./cases/lookup/a-total-after-a-link-is-narrowed.case";
import multiRoleSearchScopeCase from "./cases/authority/a-search-across-several-roles.case";
import containsFilterQuoteCase from "./cases/filter/filter-a-link-for-a-name-with-an-apostrophe.case";
import signupTokenCarriesNoCodeCase from "./cases/authority/a-signup-token-that-holds-its-code.case";
import linkTitleRealtimeCase from "./cases/realtime/a-batch-of-links-arrives-with-titles.case";
import conditionalLookupReturnChainCase from "./cases/lookup/what-is-left-reaches-every-detail-row.case";
import lookupOfLinkContainsCase from "./cases/filter/y173-search-a-borrowed-link-column.case";
import deleteWithoutUndoCaptureCase from "./cases/record/y567-delete-a-row-whose-undo-bookkeeping-is-missing.case";
import singleFieldPendingStateCase from "./cases/field/y337-a-settled-column-read-on-its-own.case";
import sparseBatchUpdateCase from "./cases/record/y331-a-batch-write-leaves-what-it-did-not-mention.case";
import generatedFormulaColumnCase from "./cases/record/y244-edit-a-cell-behind-a-generated-formula.case";
import legacyGeneratedAuditColumnCase from "./cases/record/y241-add-a-row-to-a-legacy-table.case";
import recordCollapsedDateGroupStaysHiddenCase from "./cases/record/y155-collapsed-date-group-stays-hidden.case";
import baseShareSaveIntoExistingBaseTwiceCase from "./cases/base-share/y156-save-into-existing-base-twice.case";
import baseImportFieldDescriptionCase from "./cases/base-share/y230-import-keeps-field-descriptions.case";
import baseImportNoTablesCase from "./cases/base-share/y231-import-of-a-base-without-tables.case";
import viewIncompleteFilterConditionSurvivesCase from "./cases/view/y157-incomplete-filter-condition-survives.case";
import meFilterInViewCase from "./cases/view/y329-a-view-filtered-to-me.case";
import formRequiredComputedCase from "./cases/view/y319-a-form-with-a-required-automatic-column.case";
import filterScalarLookupNoneOfLoadsCase from "./cases/filter/y158-scalar-lookup-none-of-loads.case";
import isWithinTodayFilterCase from "./cases/filter/y332-a-filter-that-says-today.case";
import lookupUserSnapshotDateSortSpansGroupCase from "./cases/lookup/y159-user-snapshot-date-sort-spans-group.case";
import rollupMetadataRenameCase from "./cases/lookup/y237-rename-a-rollup-keeps-its-total.case";
import formulaScalarValueOverLinkedTextCase from "./cases/formula/y160-scalar-value-over-linked-text.case";
import datetimeDiffDefaultUnitCase from "./cases/formula/y333-a-gap-between-two-dates.case";
import userMultiplicityFormulaCase from "./cases/formula/y321-formula-follows-a-user-column-widening.case";
import formulaErrorRepairCase from "./cases/formula/y246-repairing-a-formula-clears-its-error.case";
import linkRequiredLinkKeepsSiblingRefreshCase from "./cases/link/y161-required-link-keeps-sibling-refresh.case";
import incomingLinkCleanupCase from "./cases/link/y245-deleting-a-row-clears-links-pointing-at-it.case";
import linkPasteFormulaTitleCase from "./cases/link/y243-paste-a-name-that-is-worked-out.case";
import linkPickerPrimaryFieldCase from "./cases/link/y236-picker-keeps-the-name-column.case";
import orphanLinkFieldDeleteCase from "./cases/link/y233-delete-a-link-whose-table-is-gone.case";
import linkOneoneDeleteKeepsTableReadableCase from "./cases/link/y162-oneone-delete-keeps-table-readable.case";
import tableTrashDegradesInboundLinkCase from "./cases/table/y163-trash-degrades-inbound-link.case";
import duplicateSelectChoiceCase from "./cases/table/y330-a-table-with-a-repeated-choice.case";
import restoreInboundLinkCase from "./cases/table/y324-restore-brings-back-the-links-to-it.case";
import tableUsableAfterFailedUpdateCase from "./cases/table/y323-usable-after-a-refused-column-change.case";
import deleteErrorStateTableCase from "./cases/table/y242-delete-a-table-whose-creation-failed.case";
import linkRequiredLinkBlocksOwnerDeleteCase from "./cases/link/y174-required-link-blocks-owner-delete.case";
import recordLegacyUniqueViolationNamesFieldCase from "./cases/record/y175-legacy-unique-violation-names-field.case";
import userFieldPasteNonCollaboratorValueCase from "./cases/user-field/y176-paste-non-collaborator-value.case";
import userFieldNotifyOnAssignCase from "./cases/user-field/y327-assigning-someone-tells-them.case";
import userWriteScopeCase from "./cases/user-field/y232-write-stays-inside-the-base.case";
import userFieldGroupFoldsDriftedSnapshotsCase from "./cases/user-field/y196-group-folds-drifted-snapshots.case";
import userFieldGroupKeepsLegacyIdOutOfEmptyCase from "./cases/user-field/y197-group-keeps-legacy-id-out-of-empty.case";
import userFieldGroupKeepsUnwrappedCellOutOfEmptyCase from "./cases/user-field/y198-group-keeps-unwrapped-cell-out-of-empty.case";
import lookupStaleTextMetadataRecastsOnRebuildCase from "./cases/lookup/y177-stale-text-metadata-recasts-on-rebuild.case";
import lookupStaleTextMetadataSurvivesDisplayConvertCase from "./cases/lookup/y178-stale-text-metadata-survives-display-convert.case";
import lookupNullMultiplicityScalarRefreshesCase from "./cases/lookup/y179-null-multiplicity-scalar-refreshes.case";
import lookupNullMultiplicityScalarConvertsCase from "./cases/lookup/y180-null-multiplicity-scalar-converts.case";
import importExcelDuplicateHeadersCase from "./cases/import/y181-excel-duplicate-headers.case";
import appendImportComputedCase from "./cases/import/y317-appended-rows-get-their-computed-values.case";
import auditFieldsLastModifiedByResolvesNameCase from "./cases/audit-fields/y182-last-modified-by-resolves-name.case";
import realtimeViewFilterUpdateReachesSubscribersCase from "./cases/realtime/y183-view-filter-update-reaches-subscribers.case";
import duplicateFieldRealtimeCase from "./cases/realtime/y328-a-duplicated-column-reaches-the-open-page.case";
import lookupConfigRealtimeCase from "./cases/realtime/y320-lookup-config-change-reaches-the-page.case";
import selectOptionRemovalRealtimeCase from "./cases/realtime/y247-retiring-a-choice-reaches-the-open-page.case";
import realtimeViewGroupAndSortReachSubscribersCase from "./cases/realtime/y184-view-group-and-sort-reach-subscribers.case";
import undoDeleteRecordsUndoRestoresAllCase from "./cases/undo/y185-delete-records-undo-restores-all.case";
import linkCrossBaseLinkClearsOnDeleteCase from "./cases/link/y186-cross-base-link-clears-on-delete.case";
import importExcelHeaderBelowA1Case from "./cases/import/y187-excel-header-below-a1.case";
import selectionPasteByIdLandsOnItsOwnRowsCase from "./cases/selection/y188-paste-by-id-lands-on-its-own-rows.case";
import groupedRangeOffsetCase from "./cases/selection/y322-paste-in-a-grouped-view.case";
import tiedSortOffsetCase from "./cases/selection/y318-paste-lands-on-the-row-you-see.case";
import searchStaysInsideViewFilterCase from "./cases/search/y189-stays-inside-view-filter.case";
import searchEveryFieldCase from "./cases/search/y335-stays-inside-view-filter-when-searching-every-field.case";
import fieldUniqueToggleCase from "./cases/field/y228-turning-off-no-duplicates-lets-a-duplicate-in.case";
import timezoneAliasCase from "./cases/field/y326-a-date-column-in-an-aliased-timezone.case";
import oversizedSelectChoiceCase from "./cases/field/y325-a-value-too-long-to-be-a-choice.case";
import clearNumberDefaultCase from "./cases/field/y238-clear-a-number-default.case";
import clearDateDefaultCase from "./cases/field/y239-clear-a-date-default.case";
import clearSelectDefaultCase from "./cases/field/y240-clear-a-select-default.case";
import buttonDisplayChangeCase from "./cases/field/y235-button-rename-keeps-click-counts.case";
import textToDateConversionCase from "./cases/field/y234-convert-text-with-impossible-dates.case";
import importHeaderlessSheetCase from "./cases/import/y226-headerless-sheet-imports-every-line.case";
import linkRenameKeepsConfigCase from "./cases/link/y227-renaming-a-link-keeps-what-it-points-at.case";
import aggregationMixedCaseCase from "./cases/aggregation/y224-capitalised-column-can-be-totalled.case";
import fieldCheckboxClearedDefaultCase from "./cases/field/y225-clearing-a-checkbox-default-saves.case";
import filterPlainDateStringCase from "./cases/filter/y222-plain-date-string-filters-a-date-column.case";
import formulaOverDateLookupCase from "./cases/formula/y223-formula-over-a-looked-up-date-follows-a-change.case";
import fieldRequiredDefaultBackfillCase from "./cases/field/y221-required-default-backfills-existing-rows.case";
import lookupRollupFilterCase from "./cases/lookup/y219-rollup-condition-is-saved-and-applied.case";
import lookupRetargetCase from "./cases/lookup/y220-repointed-lookup-shows-its-new-target.case";
import tableRestoreScopeCase from "./cases/table/y218-restore-brings-back-only-its-own-delete.case";
import fieldLegacyIdTableCase from "./cases/field/y216-legacy-field-id-table-still-works.case";
import lookupNestedRenameCase from "./cases/lookup/y217-renaming-a-nested-lookup-keeps-its-choices.case";
import realtimeManualSortCase from "./cases/realtime/y214-manual-sort-reaches-the-open-page.case";
import multiFieldUpdateRealtimeCase from "./cases/realtime/y229-multi-field-update-reaches-the-open-page.case";
import fieldRatingConversionCase from "./cases/field/y213-rating-conversion-normalizes-existing-values.case";
import linkTwoToOneTableCase from "./cases/link/y215-two-links-to-one-table-get-two-columns.case";
import lookupConditionalForeignRefCase from "./cases/lookup/y207-conditional-filter-over-a-foreign-table.case";
import recordInvalidDateCase from "./cases/record/y208-invalid-date-is-not-invented.case";
import recordRatingDomainCase from "./cases/record/y209-rating-is-stored-in-whole-stars.case";
import linkSingleArrayCase from "./cases/link/y210-single-link-accepts-a-one-entry-array.case";
import linkMultiObjectCase from "./cases/link/y211-multi-link-accepts-a-bare-object.case";
import linkNullTitleCase from "./cases/link/y212-link-to-a-row-without-a-name-rewrites.case";
import recordLegacyIdStillComputesCase from "./cases/record/y204-legacy-id-row-still-computes.case";
import lookupConditionalRestoreCase from "./cases/lookup/y205-conditional-lookup-survives-restore.case";
import viewAddedFieldLandsLastCase from "./cases/view/y206-added-field-lands-after-legacy-columns.case";
import fieldDeleteSparesSharedColumnCase from "./cases/field/y201-delete-spares-a-field-sharing-its-column.case";
import recordRepeatedDeleteIsIdempotentCase from "./cases/record/y202-repeated-delete-is-idempotent.case";
import tableDuplicateWithSharedViewCase from "./cases/table/y203-duplicate-with-shared-view.case";
import selectionPasteAcrossPendingFieldCase from "./cases/selection/y199-paste-across-pending-field.case";
import selectionPasteByIdAcrossPendingFieldCase from "./cases/selection/y200-paste-by-id-across-pending-field.case";
import tableTrashDegradesInboundLinkWithoutDisplayColumnCase from "./cases/table/y190-trash-degrades-inbound-link-without-display-column.case";
import userFieldImportDoesNotNotifyAssigneeCase from "./cases/user-field/y191-import-does-not-notify-assignee.case";
import userFieldTableDuplicateDoesNotNotifyAssigneeCase from "./cases/user-field/y192-table-duplicate-does-not-notify-assignee.case";
import recordDuplicateNotifyCase from "./cases/user-field/y573-record-duplicate-does-not-notify-assignee.case";
import userFieldUndoOfDeleteDoesNotRenotifyAssigneeCase from "./cases/user-field/y193-undo-of-delete-does-not-renotify-assignee.case";
import userFieldUndoOfClearDoesNotRenotifyAssigneeCase from "./cases/user-field/y194-undo-of-clear-does-not-renotify-assignee.case";
import userFieldAssignmentBurstArrivesCoalescedCase from "./cases/user-field/y195-assignment-burst-arrives-coalesced.case";
import circularAppendBurstReachesEveryLookupCase from "./cases/lookup/y555-a-burst-of-new-rows-reaches-every-lookup.case";
import searchY164MultiFieldSearchKeepsViewFilterCase from "./cases/search/y164-multi-field-search-keeps-view-filter.case";
import authorityY404CommentsStayInsideAuthorizedRecordsCase from "./cases/authority/y404-comments-stay-inside-authorized-records.case";
import authorityY402ArchiveAuthorizedGroupedRecordCase from "./cases/authority/y402-archive-authorized-grouped-record.case";
import authorityY166Y168RestrictedSavedViewStaysUsableCase from "./cases/authority/y166-y168-restricted-saved-view-stays-usable.case";
import viewY278GroupToolsStayChineseCase from "./cases/view/y278-group-tools-stay-chinese.case";
import commentY559DeletingACommentUpdatesTheOpenPanelCase from "./cases/comment/y559-deleting-a-comment-updates-the-open-panel.case";
import authorityY386RestrictedGroupedGridStaysReadableCase from "./cases/authority/y386-restricted-grouped-grid-stays-readable.case";
import lookupY470OrdinaryRollupRejectsIncompatibleAggregationCase from "./cases/lookup/y470-ordinary-rollup-rejects-incompatible-aggregation.case";
import lookupY471Y472Y478Y492ConditionalRollupKeepsNestedOrCase from "./cases/lookup/y471-y472-y478-y492-conditional-rollup-keeps-nested-or.case";
import lookupY486ConditionalRollupRejectsIncompatibleAggregationCase from "./cases/lookup/y486-conditional-rollup-rejects-incompatible-aggregation.case";
import lookupY465OrdinaryRollupKeepsLinkedRecordIdentityCase from "./cases/lookup/y465-ordinary-rollup-keeps-linked-record-identity.case";
import lookupY479Y482ConditionalRollupEditorKeepsNestedOrCase from "./cases/lookup/y479-y482-conditional-rollup-editor-keeps-nested-or.case";
import lookupY483ConditionalRollupEditorWrapsLookupConditionsCase from "./cases/lookup/y483-conditional-rollup-editor-wraps-lookup-conditions.case";
import linkY554PickerKeepsSelectionAcrossTabsCase from "./cases/link/y554-picker-keeps-selection-across-tabs.case";
import shareViewUnreadyDataDbCase from "./cases/base-share/a-share-link-whose-database-is-away.case";
import sharedFormCoverUrlCase from "./cases/base-share/a-shared-forms-picture.case";
import sameNamedFkBaseDuplicateCase from "./cases/base-share/copy-a-base-whose-tables-share-a-key-name.case";
import crossBaseConditionalBaseIdCase from "./cases/field/a-cross-base-conditional-column-keeps-its-base.case";
import autonumberStringFilterCase from "./cases/filter/a-row-number-filter-typed-into-the-box.case";
import switchMixedBranchStorageCase from "./cases/formula/a-column-that-picks-by-case.case";
import orFilteredRollupScopeCase from "./cases/lookup/an-any-of-these-total-stays-inside-its-link.case";
import selectRollupUniqueAndCountCase from "./cases/lookup/y1279-distinct-choices-in-the-order-they-appear.case";
import jsonbLookupAggregateCase from "./cases/lookup/y1280-the-largest-of-a-borrowed-list.case";
import nestedUserArrayJoinCreateCase from "./cases/record/add-a-row-to-a-table-that-joins-people-columns.case";
import duplicatedTableStartsUnsharedCase from "./cases/table/a-duplicated-table-starts-unshared.case";
import undoCursorAfterAFailedUndoCase from "./cases/undo/a-second-undo-after-one-that-failed.case";
import legacyColumnNoPositionCase from "./cases/view/a-column-the-view-does-not-place.case";
import groupOnAnUnreadableColumnCase from "./cases/view/a-grid-grouped-by-a-column-you-cannot-read.case";
import legacyColumnVisibilityMetadataCase from "./cases/view/a-view-that-says-both-things-about-a-column.case";
import type { BugCase } from "./framework/types";
import tableY2839Case from "./cases/table/y2839-a-duplicated-table-keeps-its-rows.case";
import fieldY2854Case from "./cases/field/y2854-a-converted-created-time-keeps-its-dates.case";
import fieldY2897Case from "./cases/field/y2897-a-formula-past-a-deleted-link-turns-red.case";
import undoY2917Case from "./cases/undo/y2917-undo-brings-back-a-conditional-total.case";
import fieldY2932Case from "./cases/field/y2932-a-total-follows-its-source-to-a-date.case";
import fieldY2940Case from "./cases/field/y2940-patch-a-formula-expression.case";
import lookupY2934Case from "./cases/lookup/y2934-a-conditional-total-with-no-function-counts.case";
import lookupY2935Case from "./cases/lookup/y2935-a-conditional-sum-drops-sort-and-limit.case";
import formulaY2401Case from "./cases/formula/y2401-working-days-count-both-ends.case";
import auditY2855Case from "./cases/audit-fields/y2855-a-new-audit-column-watches-everything.case";
import auditY2857Case from "./cases/audit-fields/y2857-deleting-the-watched-column.case";
import auditY2865Case from "./cases/audit-fields/y2865-patch-back-to-watching-everything.case";
import recordY2961Case from "./cases/record/y2961-write-a-click-count-through-the-api.case";
import recordY2803Case from "./cases/record/y2803-a-duplicated-row-starts-unpressed.case";
import fieldY2805Case from "./cases/field/y2805-a-click-cap-is-a-positive-whole-number.case";
import fieldY2804Case from "./cases/field/y2804-turning-off-the-click-cap.case";
import lookupY2905Case from "./cases/lookup/y2905-a-multiple-lookup-drops-the-ring.case";
import selectionY2876Case from "./cases/selection/y2876-paste-into-a-link-to-numbered-rows.case";
import selectionY2900Case from "./cases/selection/y2900-paste-into-a-link-showing-another-column.case";
import fieldY2697Case from "./cases/field/y2697-zero-converted-to-a-checkbox-is-checked.case";
import fieldY2699Case from "./cases/field/y2699-a-tick-converted-to-a-rating-is-one-star.case";
import fieldY2713Case from "./cases/field/y2713-a-multi-select-converted-to-text-quotes-commas.case";
import fieldY2751Case from "./cases/field/y2751-a-date-converted-to-text-uses-its-own-zone.case";
import fieldY2752Case from "./cases/field/y2752-text-converted-to-a-date-lands-on-local-midnight.case";
import recordY2747Case from "./cases/record/y2747-a-day-first-date-is-read-day-first.case";
import recordY2731Case from "./cases/record/y2731-a-typecast-option-keeps-its-quoted-comma.case";
import lookupY2615Case from "./cases/lookup/y2615-rollups-of-an-empty-link.case";
import formulaY2547Case from "./cases/formula/y2547-a-formula-over-a-button-is-empty.case";
import fieldY2561Case from "./cases/field/y2561-a-select-default-follows-its-options.case";
import fieldY2870Case from "./cases/field/y2870-a-creator-converted-to-text-keeps-commas-quoted.case";
import recordY2748Case from "./cases/record/y2748-a-day-first-date-without-typecast.case";
import recordY2727Case from "./cases/record/y2727-an-option-id-is-only-text.case";
import recordY2729Case from "./cases/record/y2729-an-editor-cannot-add-an-option-through-typecast.case";
import selectionY2730Case from "./cases/selection/y2730-an-editor-cannot-add-an-option-by-pasting.case";
import userFieldY2766Case from "./cases/user-field/y2766-an-api-member-column-stays-quiet.case";
import authorityY2800Case from "./cases/authority/y2800-a-viewer-can-press-a-button.case";
import tableY2814Case from "./cases/table/y2814-a-table-cannot-start-with-a-checkbox.case";
import fieldY2903Case from "./cases/field/y2903-unnamed-computed-columns-keep-their-names.case";
import recordY3329Case from "./cases/record/y3329-an-empty-update-is-refused.case";
import filterY3332Case from "./cases/filter/y3332-a-date-compared-with-the-empty-string.case";
import viewY3337Case from "./cases/view/y3337-a-gallery-keeps-its-primary-column.case";
import lookupY3358Case from "./cases/lookup/y3358-a-conditional-count-follows-its-filter.case";
import y249ConditionalLookupKeepsAllMatchesCase from "./cases/lookup/y249-conditional-lookup-keeps-all-matches.case";
import y339MultiUserLookupFilterContractCase from "./cases/filter/y339-multi-user-lookup-filter-contract.case";
import oauthY309DeviceCodeLoginCompletesCase from "./cases/oauth/y309-device-code-login-completes.case";
import fieldY3248Case from "./cases/field/y3248-a-taken-field-name-in-your-language.case";
import viewY3350Case from "./cases/view/y3350-a-taken-view-name-in-your-language.case";
import selectionY3352Case from "./cases/selection/y3352-paste-into-a-self-link-in-your-language.case";
import baseShareY3322Case from "./cases/base-share/y3322-a-share-password-refusal-in-your-language.case";
import authY3314Case from "./cases/auth/y3314-an-unregistered-email-in-your-language.case";
import authY3315Case from "./cases/auth/y3315-an-invalid-reset-token-in-your-language.case";
import appY3317Case from "./cases/app/y3317-y3318-an-app-sign-in-refusal-in-the-visitors-language.case";
import appY3319Case from "./cases/app/y3319-an-expired-app-sign-in-in-the-visitors-language.case";
import tableY3351Case from "./cases/table/y3351-a-blank-table-name-in-your-language.case";
import importY3353Case from "./cases/import/y3353-an-empty-worksheet-in-your-language.case";
import attachmentY3569Case from "./cases/attachment/y3569-a-deleted-attachment-field-stops-counting.case";
import automationLegacyReciprocalLinkCase from "./cases/automation/an-automation-from-before-the-upgrade-still-links-across-bases.case";
import searchSparseTailCase from "./cases/search/a-search-finds-matches-after-a-long-run-of-non-matching-rows.case";
import searchLargeScopeCase from "./cases/search/a-search-highlights-inside-a-large-selection.case";
import byodbMigrationRetryCase from "./cases/space/a-legacy-data-database-migrates-on-retry.case";
import automationScriptRuntimeCase from "./cases/automation/a-script-can-call-the-automation-runtime.case";
import formulaNumericSwitchColumnCase from "./cases/formula/numeric-switch-matches-by-value-in-a-column.case";
import formulaLongSingleColumnCase from "./cases/formula/a-long-single-column-formula-recomputes-on-write.case";
import recordRequiredRing250Case from "./cases/record/a-required-self-link-ring-of-250-deletes-in-one-stream.case";
import recordRequiredRing1000Case from "./cases/record/a-required-self-link-ring-of-1000-deletes-in-one-stream.case";
import spaceConcurrentBasePurgeCase from "./cases/space/purging-a-base-twice-at-once-never-fails.case";
import formulaY3763Case from "./cases/formula/y3763-datetime-diff-counts-complete-days.case";
import fieldY3222Case from "./cases/field/y3222-an-unevaluable-checkbox-filter-is-refused.case";
import fieldY3234Case from "./cases/field/y3234-an-overlong-option-name-is-refused.case";
import userFieldY3641Case from "./cases/user-field/y3641-converting-text-to-users-matches-only-collaborators.case";
import viewY3371Case from "./cases/view/y3371-a-view-that-hides-nothing-shows-new-columns.case";
import recordY3877Case from "./cases/record/y3877-pasted-rec-prefixed-text-stays-text.case";
import baseShareY3215Case from "./cases/base-share/y3215-a-duplicated-base-keeps-its-filtered-rollups.case";
import attachmentY3370Case from "./cases/attachment/y3370-a-refused-attachment-link-is-a-client-error.case";
import linkY3638Case from "./cases/link/y3638-a-duplicated-reverse-link-keeps-its-children.case";
import linkY3420Case from "./cases/link/y3420-a-viewer-cannot-add-a-column-through-a-two-way-link.case";
import tableY3418Case from "./cases/table/y3418-a-duplicated-table-keeps-its-row-order.case";
import attachmentY3570Case from "./cases/attachment/y3570-a-leftover-attachment-reference-stops-counting.case";
import attachmentCellClearedCase from "./cases/attachment/a-cleared-attachment-cell-stops-counting.case";
import attachmentRecordDeletedCase from "./cases/attachment/a-deleted-attachment-row-stops-counting.case";
import attachmentTableDeletedCase from "./cases/attachment/a-deleted-attachment-table-stops-counting.case";
import attachmentBaseDeletedCase from "./cases/attachment/a-deleted-attachment-base-stops-counting.case";
import lookupNarrowedManyManyCase from "./cases/lookup/y7298-a-narrowed-link-keeps-multi-value-lookups-whole.case";
import lookupNarrowedOneManyCase from "./cases/lookup/a-narrowed-one-to-many-link-keeps-multi-value-lookups-whole.case";
import baseShareTextOrderColumnCase from "./cases/base-share/copy-a-base-with-a-text-order-column.case";
import baseShareVarcharOrderColumnCase from "./cases/base-share/copy-a-base-with-an-empty-varchar-order-column.case";
import fieldRollupToPlainCase from "./cases/field/a-rollup-converted-to-a-plain-field-keeps-its-values.case";
import aggregationCollapsedSelectionCase from "./cases/aggregation/selection-totals-leave-out-a-collapsed-group.case";
import undoViewDeleteLinkLimitCase from "./cases/undo/undoing-a-view-delete-restores-a-link-limit.case";
import calendarFileOpensWithAFreshLinkCase from "./cases/attachment/a-calendar-file-opens-with-a-fresh-link.case";
import batchThatAddsOptionsReachesTheOpenPageCase from "./cases/realtime/a-batch-that-adds-options-reaches-the-open-page.case";
import gb2312SheetKeepsItsChineseTextCase from "./cases/import/a-gb2312-sheet-keeps-its-chinese-text.case";
import linkRecPrefixedTitleCase from "./cases/link/y6345-a-link-filled-in-by-a-name-starting-with-rec.case";
import linkCurrencyTitleByIdCase from "./cases/link/y6346-a-currency-link-written-by-id-keeps-its-format.case";
import linkMixedListRefusedCase from "./cases/link/y6521-a-mixed-link-list-is-refused-whole.case";
import importTeaLookupMultiplicityCase from "./cases/import/a-single-value-lookup-stays-single-after-a-tea-import.case";
import importTeaEmptyRequiredUsersCase from "./cases/import/an-empty-required-person-list-in-a-tea-archive.case";
import importTeaMissingFilteredTableCase from "./cases/import/a-tea-archive-missing-a-filtered-table.case";
import tableFieldlessTrashCase from "./cases/table/trash-a-table-with-no-live-columns.case";
import authorityRelativeDateScopeCase from "./cases/authority/a-row-inside-an-after-today-scope.case";
import tableSchemaChangeSidebarCase from "./cases/table/a-table-mid-column-change-keeps-its-sidebar-place.case";
import tableSchemaChangeFolderDeleteCase from "./cases/table/a-folder-delete-takes-a-table-mid-column-change.case";
import baseShareManyViewsCopyCase from "./cases/base-share/copy-a-base-whose-table-has-more-than-20-views.case";
import spaceMovePastTrashedDashboardCase from "./cases/space/move-a-folder-past-a-dashboard-deleted-on-its-own.case";
import undoFormulaDeleteRefillsConditionalLookupCase from "./cases/undo/undoing-a-formula-delete-refills-a-conditional-lookup.case";
import viewTextConversionKeepsFiltersCase from "./cases/view/a-text-conversion-keeps-view-and-link-filters.case";

// Every runnable case, registered explicitly. scripts/case-catalog.mjs parses
// this file statically (imports + the array below), so the planner and the
// checks can enumerate cases without resolving @teable/* packages.
const cases = [
  attachmentY3569Case,
  attachmentY3570Case,
  tableY3418Case,
  linkY3420Case,
  automationLegacyReciprocalLinkCase,
  searchSparseTailCase,
  searchLargeScopeCase,
  byodbMigrationRetryCase,
  automationScriptRuntimeCase,
  formulaNumericSwitchColumnCase,
  formulaLongSingleColumnCase,
  recordRequiredRing250Case,
  recordRequiredRing1000Case,
  spaceConcurrentBasePurgeCase,
  formulaY3763Case,
  fieldY3222Case,
  fieldY3234Case,
  userFieldY3641Case,
  viewY3371Case,
  recordY3877Case,
  baseShareY3215Case,
  attachmentY3370Case,
  linkY3638Case,
  attachmentCellClearedCase,
  attachmentRecordDeletedCase,
  attachmentTableDeletedCase,
  attachmentBaseDeletedCase,
  appY3317Case,
  appY3319Case,
  tableY3351Case,
  importY3353Case,
  fieldY3248Case,
  viewY3350Case,
  selectionY3352Case,
  baseShareY3322Case,
  authY3314Case,
  authY3315Case,
  y249ConditionalLookupKeepsAllMatchesCase,
  y339MultiUserLookupFilterContractCase,
  oauthY309DeviceCodeLoginCompletesCase,
  recordY3329Case,
  filterY3332Case,
  viewY3337Case,
  lookupY3358Case,
  recordY2748Case,
  recordY2727Case,
  recordY2729Case,
  selectionY2730Case,
  userFieldY2766Case,
  authorityY2800Case,
  tableY2814Case,
  fieldY2903Case,
  fieldY2697Case,
  fieldY2699Case,
  fieldY2713Case,
  fieldY2751Case,
  fieldY2752Case,
  recordY2747Case,
  recordY2731Case,
  lookupY2615Case,
  formulaY2547Case,
  fieldY2561Case,
  fieldY2870Case,
  tableY2839Case,
  fieldY2854Case,
  fieldY2897Case,
  undoY2917Case,
  fieldY2932Case,
  fieldY2940Case,
  lookupY2934Case,
  lookupY2935Case,
  formulaY2401Case,
  auditY2855Case,
  auditY2857Case,
  auditY2865Case,
  recordY2961Case,
  recordY2803Case,
  fieldY2805Case,
  fieldY2804Case,
  lookupY2905Case,
  selectionY2876Case,
  selectionY2900Case,
  userModeValuesCase,
  userModeFiltersCase,
  lookupY483ConditionalRollupEditorWrapsLookupConditionsCase,
  lookupY479Y482ConditionalRollupEditorKeepsNestedOrCase,
  lookupY465OrdinaryRollupKeepsLinkedRecordIdentityCase,
  linkY554PickerKeepsSelectionAcrossTabsCase,
  lookupY470OrdinaryRollupRejectsIncompatibleAggregationCase,
  lookupY471Y472Y478Y492ConditionalRollupKeepsNestedOrCase,
  lookupY486ConditionalRollupRejectsIncompatibleAggregationCase,
  commentY559DeletingACommentUpdatesTheOpenPanelCase,
  authorityY404CommentsStayInsideAuthorizedRecordsCase,
  authorityY402ArchiveAuthorizedGroupedRecordCase,
  authorityY386RestrictedGroupedGridStaysReadableCase,
  viewY278GroupToolsStayChineseCase,
  authorityY166Y168RestrictedSavedViewStaysUsableCase,
  searchY164MultiFieldSearchKeepsViewFilterCase,
  smokeAuthUserCase,
  recordBulkUpdate100MixedLandsCase,
  lookupOfRollupCreateCase,
  aiConfigOnlyChangePlanCase,
  emptyWriteNormalizationCase,
  tableDeleteCollaboratorRecoveryCase,
  archiveRecountCase,
  projectedGroupHeadersCase,
  dateGroupDayStatisticsCase,
  formulaBranchAlertCase,
  wideWindowSocketLoadCase,
  provisionWindowReadRaceCase,
  numberShowAsClearedCase,
  sharePickerEmailOracleCase,
  wholeBaseShareReplayCase,
  sidewaysPhotoDimensionsCase,
  twoWayLinkDeleteCleanupCase,
  pluginSecretInListCase,
  uploadPathFromTheClientCase,
  oauthScopeNotWidenedCase,
  hiddenNodeStillReferencedCase,
  tokenReachesItsOwnArtifactCase,
  formSubmitFlagCannotBrickCase,
  linkPickerForeignScopeCase,
  restrictedCannotShareABaseCase,
  searchHiddenFieldInlinedViewCase,
  dateGroupMonthStatisticsCase,
  rollupExpressionConvertCase,
  lookupMultiplicityVoCase,
  linkPickerShareLookupCase,
  manyoneTypecastShapeCase,
  rowCountSearchProjectionCase,
  shareCopyOutsidePanelCase,
  lookupSelectChoicesKeptCase,
  booleanFormulaFilterCase,
  duplicateBaseRecentListCase,
  fieldOptionPreservationCase,
  departmentShareUserPickerCase,
  staleViewColumnMetaCase,
  nestedFilterConjunctionCase,
  conditionalRollupUserMatchCase,
  weekdayStartDayCase,
  fromnowUnitCase,
  formulaOverSystemColumnsCase,
  trackedModifiedSortCase,
  dateSortHiddenTimeCase,
  lookupNumberSortCase,
  rollupOverLookupValuesCase,
  newFieldInCustomizedViewCase,
  trashBehindALookupOfLinkCase,
  formulaCascadeBlankNumberCase,
  formulaMonthNestedTotalsCase,
  linkNarrowedRollupRefreshCase,
  multiRoleSearchScopeCase,
  containsFilterQuoteCase,
  signupTokenCarriesNoCodeCase,
  linkTitleRealtimeCase,
  conditionalLookupReturnChainCase,
  lookupOfLinkContainsCase,
  deleteWithoutUndoCaptureCase,
  singleFieldPendingStateCase,
  sparseBatchUpdateCase,
  generatedFormulaColumnCase,
  legacyGeneratedAuditColumnCase,
  recordCollapsedDateGroupStaysHiddenCase,
  baseShareSaveIntoExistingBaseTwiceCase,
  baseImportFieldDescriptionCase,
  baseImportNoTablesCase,
  viewIncompleteFilterConditionSurvivesCase,
  meFilterInViewCase,
  formRequiredComputedCase,
  filterScalarLookupNoneOfLoadsCase,
  isWithinTodayFilterCase,
  lookupUserSnapshotDateSortSpansGroupCase,
  rollupMetadataRenameCase,
  formulaScalarValueOverLinkedTextCase,
  datetimeDiffDefaultUnitCase,
  userMultiplicityFormulaCase,
  formulaErrorRepairCase,
  linkRequiredLinkKeepsSiblingRefreshCase,
  incomingLinkCleanupCase,
  linkPasteFormulaTitleCase,
  linkPickerPrimaryFieldCase,
  orphanLinkFieldDeleteCase,
  linkOneoneDeleteKeepsTableReadableCase,
  tableTrashDegradesInboundLinkCase,
  duplicateSelectChoiceCase,
  restoreInboundLinkCase,
  tableUsableAfterFailedUpdateCase,
  deleteErrorStateTableCase,
  linkRequiredLinkBlocksOwnerDeleteCase,
  recordLegacyUniqueViolationNamesFieldCase,
  userFieldPasteNonCollaboratorValueCase,
  userFieldNotifyOnAssignCase,
  userWriteScopeCase,
  lookupStaleTextMetadataRecastsOnRebuildCase,
  lookupStaleTextMetadataSurvivesDisplayConvertCase,
  lookupNullMultiplicityScalarRefreshesCase,
  lookupNullMultiplicityScalarConvertsCase,
  importExcelDuplicateHeadersCase,
  appendImportComputedCase,
  auditFieldsLastModifiedByResolvesNameCase,
  realtimeViewFilterUpdateReachesSubscribersCase,
  duplicateFieldRealtimeCase,
  lookupConfigRealtimeCase,
  selectOptionRemovalRealtimeCase,
  realtimeViewGroupAndSortReachSubscribersCase,
  undoDeleteRecordsUndoRestoresAllCase,
  linkCrossBaseLinkClearsOnDeleteCase,
  importExcelHeaderBelowA1Case,
  selectionPasteByIdLandsOnItsOwnRowsCase,
  groupedRangeOffsetCase,
  tiedSortOffsetCase,
  searchStaysInsideViewFilterCase,
  searchEveryFieldCase,
  fieldUniqueToggleCase,
  timezoneAliasCase,
  oversizedSelectChoiceCase,
  clearNumberDefaultCase,
  clearDateDefaultCase,
  clearSelectDefaultCase,
  buttonDisplayChangeCase,
  textToDateConversionCase,
  importHeaderlessSheetCase,
  linkRenameKeepsConfigCase,
  aggregationMixedCaseCase,
  fieldCheckboxClearedDefaultCase,
  filterPlainDateStringCase,
  formulaOverDateLookupCase,
  fieldRequiredDefaultBackfillCase,
  lookupRollupFilterCase,
  lookupRetargetCase,
  tableRestoreScopeCase,
  fieldLegacyIdTableCase,
  lookupNestedRenameCase,
  realtimeManualSortCase,
  multiFieldUpdateRealtimeCase,
  fieldRatingConversionCase,
  linkTwoToOneTableCase,
  lookupConditionalForeignRefCase,
  recordInvalidDateCase,
  recordRatingDomainCase,
  linkSingleArrayCase,
  linkMultiObjectCase,
  linkNullTitleCase,
  recordLegacyIdStillComputesCase,
  lookupConditionalRestoreCase,
  viewAddedFieldLandsLastCase,
  fieldDeleteSparesSharedColumnCase,
  recordRepeatedDeleteIsIdempotentCase,
  tableDuplicateWithSharedViewCase,
  userFieldGroupFoldsDriftedSnapshotsCase,
  userFieldGroupKeepsLegacyIdOutOfEmptyCase,
  userFieldGroupKeepsUnwrappedCellOutOfEmptyCase,
  selectionPasteAcrossPendingFieldCase,
  selectionPasteByIdAcrossPendingFieldCase,
  tableTrashDegradesInboundLinkWithoutDisplayColumnCase,
  userFieldImportDoesNotNotifyAssigneeCase,
  userFieldTableDuplicateDoesNotNotifyAssigneeCase,
  recordDuplicateNotifyCase,
  userFieldUndoOfDeleteDoesNotRenotifyAssigneeCase,
  userFieldUndoOfClearDoesNotRenotifyAssigneeCase,
  userFieldAssignmentBurstArrivesCoalescedCase,
  circularAppendBurstReachesEveryLookupCase,
  shareViewUnreadyDataDbCase,
  sharedFormCoverUrlCase,
  sameNamedFkBaseDuplicateCase,
  crossBaseConditionalBaseIdCase,
  autonumberStringFilterCase,
  switchMixedBranchStorageCase,
  orFilteredRollupScopeCase,
  selectRollupUniqueAndCountCase,
  jsonbLookupAggregateCase,
  nestedUserArrayJoinCreateCase,
  duplicatedTableStartsUnsharedCase,
  undoCursorAfterAFailedUndoCase,
  legacyColumnNoPositionCase,
  groupOnAnUnreadableColumnCase,
  legacyColumnVisibilityMetadataCase,
  lookupNarrowedManyManyCase,
  lookupNarrowedOneManyCase,
  baseShareTextOrderColumnCase,
  baseShareVarcharOrderColumnCase,
  fieldRollupToPlainCase,
  aggregationCollapsedSelectionCase,
  undoViewDeleteLinkLimitCase,
  calendarFileOpensWithAFreshLinkCase,
  batchThatAddsOptionsReachesTheOpenPageCase,
  gb2312SheetKeepsItsChineseTextCase,
  linkRecPrefixedTitleCase,
  linkCurrencyTitleByIdCase,
  linkMixedListRefusedCase,
  importTeaLookupMultiplicityCase,
  importTeaEmptyRequiredUsersCase,
  importTeaMissingFilteredTableCase,
  tableFieldlessTrashCase,
  authorityRelativeDateScopeCase,
  tableSchemaChangeSidebarCase,
  tableSchemaChangeFolderDeleteCase,
  baseShareManyViewsCopyCase,
  spaceMovePastTrashedDashboardCase,
  undoFormulaDeleteRefillsConditionalLookupCase,
  viewTextConversionKeepsFiltersCase,
] satisfies BugCase[];

const caseById = new Map<string, BugCase>(
  cases.map((bugCase) => [bugCase.id, bugCase]),
);

if (caseById.size !== cases.length) {
  throw new Error("Duplicate case ids in registry.ts");
}

export const listBugCaseIds = () => cases.map((bugCase) => bugCase.id);

// Filter semantics are deliberately minimal — exact ids, comma-separated, or
// "all" — and duplicated in scripts/case-catalog.mjs for the planner. Keeping
// both resolvers this trivial is what keeps them aligned; aliases and globs
// would give them room to drift.
export const resolveBugCaseIds = (caseFilter = "all"): string[] => {
  const trimmed = caseFilter.trim();
  if (!trimmed || trimmed === "all" || trimmed === "*") {
    return listBugCaseIds();
  }

  const caseIds = [
    ...new Set(
      trimmed
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];

  const unknown = caseIds.filter((caseId) => !caseById.has(caseId));
  if (unknown.length > 0) {
    throw new Error(
      `Unsupported E2E_LAB_CASE_FILTER: ${unknown.join(", ")}. ` +
        `Available cases: ${listBugCaseIds().join(", ")}, or "all".`,
    );
  }

  return caseIds;
};

export const getBugCase = (caseId: string): BugCase => {
  const bugCase = caseById.get(caseId);
  if (!bugCase) {
    throw new Error(
      `Unknown case id: ${caseId}. Available: ${listBugCaseIds().join(", ")}`,
    );
  }
  return bugCase;
};

export const listBugCases = (caseFilter?: string) =>
  resolveBugCaseIds(caseFilter).map(getBugCase);
